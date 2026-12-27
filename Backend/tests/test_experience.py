"""The Experience section comes from the database, one row for each job."""

import unittest
from datetime import date

from tests.api import SessionLocal, call, fresh_database, models

PATH = "/api/v1/experience"


class ExperienceTests(unittest.TestCase):
    def setUp(self):
        fresh_database()

    def save(self, *rows):
        with SessionLocal() as db:
            db.add_all(models.Experience(**row) for row in rows)
            db.commit()

    def test_no_jobs_gives_an_empty_list(self):
        answer = call("GET", PATH)
        self.assertEqual((answer.status, answer.data), (200, {"data": []}))

    def test_jobs_at_one_employer_are_together_in_the_saved_order(self):
        # Saved in another order than sort_order, as after an edit.
        self.save(
            {"sort_order": 3, "kind": "Work", "organization": "Center", "title": "Executive",
             "start_date": date(2024, 9, 1), "end_date": date(2026, 12, 15)},
            {"sort_order": 1, "kind": "Research", "organization": "Lab", "title": "Engineer",
             "start_date": date(2024, 12, 1), "end_date": date(2026, 5, 31)},
            {"sort_order": 2, "kind": "Work", "organization": "Center", "title": "In-Charge",
             "start_date": date(2026, 12, 16)},
        )
        found = [(e["organization"], [r["title"] for r in e["roles"]]) for e in call("GET", PATH).data["data"]]
        self.assertEqual(found, [("Lab", ["Engineer"]), ("Center", ["In-Charge", "Executive"])])

    def test_every_field_reaches_the_website(self):
        self.save({
            "sort_order": 1, "kind": "Work", "organization": "Center", "organization_note": "A brand",
            "location": "Rajshahi", "title": "Executive", "place": "Main Branch", "start_date": date(2024, 9, 1),
            "note": "Part-time", "summary": "Exams.", "points": ["First", "Second"],
        })
        self.assertEqual(call("GET", PATH).data["data"], [{
            "kind": "Work", "organization": "Center", "note": "A brand", "location": "Rajshahi",
            "roles": [{
                "title": "Executive", "place": "Main Branch", "start": "2024-09", "end": None,
                "note": "Part-time", "summary": "Exams.", "points": ["First", "Second"],
            }],
        }])


if __name__ == "__main__":
    unittest.main()
