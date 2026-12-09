import unittest
from harness import load, solve


class TestSpecial(unittest.TestCase):
    def test_338(self):
        self.assertEqual(solve(338, "countBits", 2), [0, 1, 1])
        self.assertEqual(solve(338, "countBits", 5), [0, 1, 1, 2, 1, 2])
        self.assertEqual(solve(338, "countBits", 0), [0])

    def test_136(self):
        self.assertEqual(solve(136, "singleNumber", [2, 2, 1]), 1)
        self.assertEqual(solve(136, "singleNumber", [4, 1, 2, 1, 2]), 4)
        self.assertEqual(solve(136, "singleNumber", [1]), 1)
        self.assertEqual(solve(136, "singleNumber", [-1, -1, -2]), -2)

    def test_1318(self):
        self.assertEqual(solve(1318, "minFlips", 2, 6, 5), 3)
        self.assertEqual(solve(1318, "minFlips", 4, 2, 7), 1)
        self.assertEqual(solve(1318, "minFlips", 1, 2, 3), 0)
        self.assertEqual(solve(1318, "minFlips", 7, 7, 0), 6)

    def test_208(self):
        trie = load(208)["Trie"]()
        trie.insert("apple")
        self.assertTrue(trie.search("apple"))
        self.assertFalse(trie.search("app"))
        self.assertTrue(trie.startsWith("app"))
        trie.insert("app")
        self.assertTrue(trie.search("app"))
        self.assertFalse(trie.startsWith("b"))

    def test_1268(self):
        out = solve(1268, "suggestedProducts", ["mobile", "mouse", "moneypot", "monitor", "mousepad"], "mouse")
        self.assertEqual(out, [["mobile", "moneypot", "monitor"], ["mobile", "moneypot", "monitor"],
                               ["mouse", "mousepad"], ["mouse", "mousepad"], ["mouse", "mousepad"]])
        self.assertEqual(solve(1268, "suggestedProducts", ["havana"], "havana"), [["havana"]] * 6)
        self.assertEqual(solve(1268, "suggestedProducts", ["havana"], "tatiana"), [[]] * 7)

    def test_435(self):
        self.assertEqual(solve(435, "eraseOverlapIntervals", [[1, 2], [2, 3], [3, 4], [1, 3]]), 1)
        self.assertEqual(solve(435, "eraseOverlapIntervals", [[1, 2], [1, 2], [1, 2]]), 2)
        self.assertEqual(solve(435, "eraseOverlapIntervals", [[1, 2], [2, 3]]), 0)

    def test_452(self):
        self.assertEqual(solve(452, "findMinArrowShots", [[10, 16], [2, 8], [1, 6], [7, 12]]), 2)
        self.assertEqual(solve(452, "findMinArrowShots", [[1, 2], [3, 4], [5, 6], [7, 8]]), 4)
        self.assertEqual(solve(452, "findMinArrowShots", [[1, 2], [2, 3], [3, 4], [4, 5]]), 2)
        self.assertEqual(solve(452, "findMinArrowShots", [[-2147483648, 2147483647]]), 1)

    def test_739(self):
        self.assertEqual(solve(739, "dailyTemperatures", [73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0])
        self.assertEqual(solve(739, "dailyTemperatures", [30, 40, 50, 60]), [1, 1, 1, 0])
        self.assertEqual(solve(739, "dailyTemperatures", [30, 60, 90]), [1, 1, 0])

    def test_901(self):
        spanner = load(901)["StockSpanner"]()
        self.assertEqual([spanner.next(p) for p in (100, 80, 60, 70, 60, 75, 85)], [1, 1, 1, 2, 1, 4, 6])


if __name__ == "__main__":
    unittest.main()
