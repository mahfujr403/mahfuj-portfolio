"""Public answers must not hold what visitors entrusted to the site."""

import unittest
from unittest import mock

from sqlalchemy.orm import Session

from tests.api import SessionLocal, app, call, fresh_database, models

EMAIL = "visitor@example.com"
INTERNAL = "connection to db-host.internal failed for user portfolio_owner"
CONTACT = {"name": "Visitor", "email": EMAIL, "subject": "Hello", "message": "Hi"}


class ApiCase(unittest.TestCase):
    def setUp(self):
        fresh_database()
        with SessionLocal() as db:
            blog = models.Blog(slug="first", title="First")
            db.add(blog)
            db.flush()
            comment = models.BlogComment(blog_id=blog.id, author="Visitor", author_email=EMAIL, content="Nice")
            db.add_all([comment, models.ContactMessage(name="Visitor", email=EMAIL, message="Private")])
            db.commit()
            self.comments = f"/api/v1/blogs/{blog.id}/comments"
            self.replies = f"{self.comments}/{comment.id}/replies"


class VisitorEmailTests(ApiCase):
    def test_comment_list_has_the_comment_but_no_email(self):
        answer = call("GET", self.comments)
        self.assertEqual([c["content"] for c in answer.data], ["Nice"])
        self.assertNotIn("authorEmail", answer.data[0])
        self.assertNotIn(EMAIL, answer.text)

    def test_new_comment_and_reply_do_not_send_the_email_back(self):
        for path in (self.comments, self.replies):
            with self.subTest(path=path):
                answer = call("POST", path, {"author": "Visitor", "author_email": EMAIL, "content": "New"})
                self.assertEqual(answer.status, 201)
                self.assertNotIn(EMAIL, answer.text)

    def test_owner_still_has_the_email_in_the_database(self):
        call("POST", self.comments, {"author": "Visitor", "author_email": EMAIL, "content": "New"})
        with SessionLocal() as db:
            saved = db.query(models.BlogComment).filter_by(content="New").one()
            self.assertEqual(saved.author_email, EMAIL)

    def test_no_public_page_of_the_api_shows_a_visitors_email(self):
        paths = [path for path, methods in app.openapi()["paths"].items() if "get" in methods]
        self.assertGreaterEqual(len(paths), 12)
        for path in paths:
            with self.subTest(path=path):
                answer = call("GET", path.replace("{blog_id}", "1").replace("{slug}", "first"))
                self.assertNotIn(EMAIL, answer.text)


class ErrorTextTests(ApiCase):
    def fail_to_save(self, path, body):
        with mock.patch.object(Session, "commit", side_effect=RuntimeError(INTERNAL)):
            return call("POST", path, body)

    def test_contact_form_hides_the_internal_error(self):
        with self.assertLogs("portfolio", "ERROR") as log:
            answer = self.fail_to_save("/api/v1/contact", CONTACT)
        self.assertEqual(answer.status, 500)
        self.assertNotIn(INTERNAL, answer.text)
        self.assertIn("try again", answer.data["detail"])
        self.assertIn("RuntimeError", log.output[0])
        self.assertNotIn(EMAIL, log.output[0])

    def test_comment_form_hides_the_internal_error(self):
        answer = self.fail_to_save(
            self.comments, {"author": "Visitor", "author_email": EMAIL, "content": "New"})
        self.assertEqual(answer.status, 500)
        self.assertNotIn(INTERNAL, answer.text)

    def test_contact_form_still_saves(self):
        self.assertTrue(call("POST", "/api/v1/contact", CONTACT).data["success"])
        with SessionLocal() as db:
            self.assertEqual(db.query(models.ContactMessage).count(), 2)


class ContactFormTests(ApiCase):
    def saved_subject(self, body):
        self.assertEqual(call("POST", "/api/v1/contact", body).status, 200)
        with SessionLocal() as db:
            return db.query(models.ContactMessage).filter_by(message=body["message"]).one().subject

    def test_subject_is_saved(self):
        self.assertEqual(self.saved_subject(CONTACT), "Hello")

    def test_message_without_a_subject_is_accepted(self):
        body = {key: value for key, value in CONTACT.items() if key != "subject"}
        self.assertIsNone(self.saved_subject(body))


class SkillTests(ApiCase):
    def test_skills_have_no_invented_percentage(self):
        with SessionLocal() as db:
            category = models.SkillCategory(name="Languages")
            category.skills = [models.Skill(name="Python", level=95)]
            db.add(category)
            db.commit()
        expected = [{"category": "Languages", "skills": [{"name": "Python"}]}]
        self.assertEqual(call("GET", "/api/v1/skills").data["data"], expected)
        self.assertEqual(call("GET", "/api/v1/homepage").data["skills"], expected)


class ContentTypeTests(ApiCase):
    """Another website can send a form without naming a type, and no browser check stops it."""

    def test_message_without_a_content_type_is_refused(self):
        self.assertEqual(call("POST", "/api/v1/contact", CONTACT, content_type=None).status, 422)
        with SessionLocal() as db:
            self.assertEqual(db.query(models.ContactMessage).count(), 1)


class ListSizeTests(ApiCase):
    def test_visitor_lists_have_a_maximum(self):
        for path in (self.comments, "/api/v1/contact/comments"):
            with self.subTest(path=path):
                self.assertEqual(call("GET", f"{path}?limit=100").status, 200)
                self.assertEqual(call("GET", f"{path}?limit=101").status, 422)

    def test_every_list_refuses_negative_numbers(self):
        lists = [self.comments, "/api/v1/contact/comments", "/api/v1/projects",
                 "/api/v1/publications", "/api/v1/blogs", "/api/v1/achievements"]
        for path in lists:
            for bad in ("limit=0", "limit=-1", "offset=-1"):
                with self.subTest(path=path, value=bad):
                    self.assertEqual(call("GET", f"{path}?{bad}").status, 422)


class ServerTests(ApiCase):
    def test_app_starts_and_is_healthy(self):
        self.assertEqual(call("GET", "/health").data, {"status": "ok"})

    def test_there_is_no_pretend_prediction_address(self):
        self.assertEqual(call("POST", "/api/v1/predict", {}).status, 404)

    def test_answers_tell_caches_that_compression_differs(self):
        self.assertIn("Accept-Encoding", call("GET", "/api/v1/stats").headers["vary"])


if __name__ == "__main__":
    unittest.main()
