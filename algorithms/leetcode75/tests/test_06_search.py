import unittest
from harness import load, solve


class TestSearch(unittest.TestCase):
    def test_215(self):
        self.assertEqual(solve(215, "findKthLargest", [3, 2, 1, 5, 6, 4], 2), 5)
        self.assertEqual(solve(215, "findKthLargest", [3, 2, 3, 1, 2, 4, 5, 5, 6], 4), 4)
        self.assertEqual(solve(215, "findKthLargest", [1], 1), 1)

    def test_2336(self):
        s = load(2336)["SmallestInfiniteSet"]()
        s.addBack(2)
        self.assertEqual([s.popSmallest() for _ in range(3)], [1, 2, 3])
        s.addBack(1)
        self.assertEqual([s.popSmallest() for _ in range(3)], [1, 4, 5])
        s.addBack(100)
        s.addBack(3)
        s.addBack(3)
        self.assertEqual([s.popSmallest(), s.popSmallest()], [3, 6])

    def test_2542(self):
        self.assertEqual(solve(2542, "maxScore", [1, 3, 3, 2], [2, 1, 3, 4], 3), 12)
        self.assertEqual(solve(2542, "maxScore", [4, 2, 3, 1, 1], [7, 5, 10, 9, 6], 1), 30)

    def test_2462(self):
        self.assertEqual(solve(2462, "totalCost", [17, 12, 10, 2, 7, 2, 11, 20, 8], 3, 4), 11)
        self.assertEqual(solve(2462, "totalCost", [1, 2, 4, 1], 3, 3), 4)
        self.assertEqual(solve(2462, "totalCost", [5], 1, 5), 5)

    def test_374(self):
        for pick, n in ((6, 10), (1, 1), (1, 2), (2, 2), (7, 7)):
            ns = load(374)
            ns["guess"] = lambda num, pick=pick: 0 if num == pick else (-1 if num > pick else 1)
            self.assertEqual(ns["Solution"]().guessNumber(n), pick)

    def test_2300(self):
        self.assertEqual(solve(2300, "successfulPairs", [5, 1, 3], [1, 2, 3, 4, 5], 7), [4, 0, 3])
        self.assertEqual(solve(2300, "successfulPairs", [3, 1, 2], [8, 5, 8], 16), [2, 0, 2])

    def test_162(self):
        for nums in ([1, 2, 3, 1], [1, 2, 1, 3, 5, 6, 4], [1], [1, 2], [2, 1]):
            i = solve(162, "findPeakElement", nums)
            left = nums[i - 1] if i > 0 else float("-inf")
            right = nums[i + 1] if i + 1 < len(nums) else float("-inf")
            self.assertTrue(left < nums[i] > right, nums)

    def test_875(self):
        self.assertEqual(solve(875, "minEatingSpeed", [3, 6, 7, 11], 8), 4)
        self.assertEqual(solve(875, "minEatingSpeed", [30, 11, 23, 4, 20], 5), 30)
        self.assertEqual(solve(875, "minEatingSpeed", [30, 11, 23, 4, 20], 6), 23)

    def test_17(self):
        self.assertEqual(sorted(solve(17, "letterCombinations", "23")),
                         ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"])
        self.assertEqual(solve(17, "letterCombinations", ""), [])
        self.assertEqual(sorted(solve(17, "letterCombinations", "2")), ["a", "b", "c"])

    def test_216(self):
        self.assertEqual(sorted(solve(216, "combinationSum3", 3, 7)), [[1, 2, 4]])
        self.assertEqual(sorted(solve(216, "combinationSum3", 3, 9)), [[1, 2, 6], [1, 3, 5], [2, 3, 4]])
        self.assertEqual(solve(216, "combinationSum3", 4, 1), [])


if __name__ == "__main__":
    unittest.main()
