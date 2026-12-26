"""Lists keep one order, also after a row was edited."""

import unittest

from tests.api import SessionLocal, call, fresh_database, models


class ListOrderTests(unittest.TestCase):
    def setUp(self):
        fresh_database()
        with SessionLocal() as db:
            for number, year in ((1, 2025), (2, 2026), (3, 2025), (4, 2026)):
                db.add(models.Publication(id=number, slug=f"paper-{number}", title=f"Paper {number}", year=year))
            for number in (2, 1, 3):
                db.add(models.Project(id=number, slug=f"project-{number}", title=f"Project {number}", tag="other"))
                db.flush()
            db.commit()

    def slugs(self, path):
        return [item["slug"] for item in call("GET", path).data]

    def test_publications_are_newest_first(self):
        self.assertEqual(self.slugs("/api/v1/publications"), ["paper-4", "paper-2", "paper-3", "paper-1"])

    def test_pages_of_the_list_do_not_overlap(self):
        pages = [self.slugs(f"/api/v1/publications?limit=2&offset={start}") for start in (0, 2)]
        self.assertEqual(pages, [["paper-4", "paper-2"], ["paper-3", "paper-1"]])

    def test_next_link_follows_the_list(self):
        self.assertEqual(call("GET", "/api/v1/publications/paper-2/neighbors").data["next"]["slug"], "paper-3")

    def test_projects_and_home_page_use_the_same_order(self):
        self.assertEqual(self.slugs("/api/v1/projects"), ["project-1", "project-2", "project-3"])
        home = call("GET", "/api/v1/homepage").data
        self.assertEqual([p["slug"] for p in home["publications"]], ["paper-4", "paper-2", "paper-3"])
        self.assertEqual([p["slug"] for p in home["projects"]], ["project-1", "project-2", "project-3"])


if __name__ == "__main__":
    unittest.main()
