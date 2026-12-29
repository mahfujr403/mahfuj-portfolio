"""A project or paper that was added to the database brings everything the website shows."""

import unittest

from tests.api import SessionLocal, call, fresh_database, models

CARD = {"badge": "Detector", "highlights": [{"label": "Task", "value": "Test"}]}


class ContentFieldTests(unittest.TestCase):
    def setUp(self):
        fresh_database()
        with SessionLocal() as db:
            db.add(models.Project(id=1, slug="full", title="Full", tag="other", role="I built it.", paper_slug="paper",
                                  card=CARD, model={"architecture": "CNN"}, dataset={"name": "Data"}))
            db.add(models.Project(id=2, slug="bare", title="Bare", tag="other"))
            db.add(models.Publication(id=1, slug="paper", title="Paper", year=2026, pages="1-6",
                                      proceedings="Book", home_order=1))
            db.add(models.Publication(id=2, slug="bare", title="Bare"))
            db.commit()

    def test_project_list_and_page(self):
        first, second = call("GET", "/api/v1/projects").data
        self.assertEqual((first["paperSlug"], first["card"]), ("paper", CARD))
        self.assertEqual((first["model"], first["dataset"]), ({"architecture": "CNN"}, {"name": "Data"}))
        self.assertEqual((second["paperSlug"], second["card"]), (None, None))
        page = call("GET", "/api/v1/projects/full").data
        self.assertEqual((page["role"], page["paperSlug"], page["card"]), ("I built it.", "paper", CARD))

    def test_paper_list_and_page(self):
        first, second = call("GET", "/api/v1/publications").data
        # An empty year must not break the list.
        paper, bare = (first, second) if first["slug"] == "paper" else (second, first)
        for answer in (paper, call("GET", "/api/v1/publications/paper").data):
            self.assertEqual((answer["pages"], answer["proceedings"], answer["homeOrder"]), ("1-6", "Book", 1))
        self.assertEqual((bare["pages"], bare["homeOrder"], bare["year"]), (None, None, None))


if __name__ == "__main__":
    unittest.main()
