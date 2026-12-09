import unittest
from harness import list_values, load, make_list, solve


class TestLinear(unittest.TestCase):
    def test_2215(self):
        a, b = solve(2215, "findDifference", [1, 2, 3], [2, 4, 6])
        self.assertEqual((sorted(a), sorted(b)), ([1, 3], [4, 6]))
        a, b = solve(2215, "findDifference", [1, 2, 3, 3], [1, 1, 2, 2])
        self.assertEqual((sorted(a), sorted(b)), ([3], []))

    def test_1207(self):
        self.assertTrue(solve(1207, "uniqueOccurrences", [1, 2, 2, 1, 1, 3]))
        self.assertFalse(solve(1207, "uniqueOccurrences", [1, 2]))
        self.assertTrue(solve(1207, "uniqueOccurrences", [-3, 0, 1, -3, 1, 1, 1, -3, 10, 0]))

    def test_1657(self):
        self.assertTrue(solve(1657, "closeStrings", "abc", "bca"))
        self.assertFalse(solve(1657, "closeStrings", "a", "aa"))
        self.assertTrue(solve(1657, "closeStrings", "cabbba", "abbccc"))
        self.assertFalse(solve(1657, "closeStrings", "uau", "ssx"))

    def test_2352(self):
        self.assertEqual(solve(2352, "equalPairs", [[3, 2, 1], [1, 7, 6], [2, 7, 7]]), 1)
        self.assertEqual(solve(2352, "equalPairs", [[3, 1, 2, 2], [1, 4, 4, 5], [2, 4, 2, 2], [2, 4, 2, 2]]), 3)

    def test_2390(self):
        self.assertEqual(solve(2390, "removeStars", "leet**cod*e"), "lecoe")
        self.assertEqual(solve(2390, "removeStars", "erase*****"), "")

    def test_735(self):
        self.assertEqual(solve(735, "asteroidCollision", [5, 10, -5]), [5, 10])
        self.assertEqual(solve(735, "asteroidCollision", [8, -8]), [])
        self.assertEqual(solve(735, "asteroidCollision", [10, 2, -5]), [10])
        self.assertEqual(solve(735, "asteroidCollision", [-2, -1, 1, 2]), [-2, -1, 1, 2])

    def test_394(self):
        self.assertEqual(solve(394, "decodeString", "3[a]2[bc]"), "aaabcbc")
        self.assertEqual(solve(394, "decodeString", "3[a2[c]]"), "accaccacc")
        self.assertEqual(solve(394, "decodeString", "2[abc]3[cd]ef"), "abcabccdcdcdef")
        self.assertEqual(solve(394, "decodeString", "10[a]"), "a" * 10)

    def test_933(self):
        counter = load(933)["RecentCounter"]()
        self.assertEqual([counter.ping(t) for t in (1, 100, 3001, 3002)], [1, 2, 3, 3])

    def test_649(self):
        self.assertEqual(solve(649, "predictPartyVictory", "RD"), "Radiant")
        self.assertEqual(solve(649, "predictPartyVictory", "RDD"), "Dire")

    def test_2095(self):
        self.assertEqual(list_values(solve(2095, "deleteMiddle", make_list([1, 3, 4, 7, 1, 2, 6]))), [1, 3, 4, 1, 2, 6])
        self.assertEqual(list_values(solve(2095, "deleteMiddle", make_list([1, 2, 3, 4]))), [1, 2, 4])
        self.assertEqual(list_values(solve(2095, "deleteMiddle", make_list([2, 1]))), [2])
        self.assertIsNone(solve(2095, "deleteMiddle", make_list([1])))

    def test_328(self):
        self.assertEqual(list_values(solve(328, "oddEvenList", make_list([1, 2, 3, 4, 5]))), [1, 3, 5, 2, 4])
        self.assertEqual(list_values(solve(328, "oddEvenList", make_list([2, 1, 3, 5, 6, 4, 7]))), [2, 3, 6, 7, 1, 5, 4])
        self.assertIsNone(solve(328, "oddEvenList", None))

    def test_206(self):
        self.assertEqual(list_values(solve(206, "reverseList", make_list([1, 2, 3, 4, 5]))), [5, 4, 3, 2, 1])
        self.assertIsNone(solve(206, "reverseList", None))

    def test_2130(self):
        self.assertEqual(solve(2130, "pairSum", make_list([5, 4, 2, 1])), 6)
        self.assertEqual(solve(2130, "pairSum", make_list([4, 2, 2, 3])), 7)
        self.assertEqual(solve(2130, "pairSum", make_list([1, 100000])), 100001)


if __name__ == "__main__":
    unittest.main()
