import unittest
from contextlib import redirect_stdout
from io import StringIO

from today import stars_counter


class StarsCounterTests(unittest.TestCase):
    def test_sums_available_counts_and_warns_for_unavailable_counts(self):
        repositories = [
            {'node': {'nameWithOwner': 'realyoterry/site', 'stargazers': {'totalCount': 3}}},
            {'node': {'nameWithOwner': 'realyoterry/private', 'stargazers': None}},
        ]
        output = StringIO()

        with redirect_stdout(output):
            total = stars_counter(repositories)

        self.assertEqual(total, 3)
        self.assertIn('stargazer count unavailable for realyoterry/private', output.getvalue())


if __name__ == '__main__':
    unittest.main()
