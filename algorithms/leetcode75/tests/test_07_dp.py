import unittest
from harness import solve


class TestDp(unittest.TestCase):
    def test_1137(self):
        self.assertEqual(solve(1137, "tribonacci", 4), 4)
        self.assertEqual(solve(1137, "tribonacci", 25), 1389537)
        self.assertEqual([solve(1137, "tribonacci", i) for i in range(5)], [0, 1, 1, 2, 4])

    def test_746(self):
        self.assertEqual(solve(746, "minCostClimbingStairs", [10, 15, 20]), 15)
        self.assertEqual(solve(746, "minCostClimbingStairs", [1, 100, 1, 1, 1, 100, 1, 1, 100, 1]), 6)

    def test_198(self):
        self.assertEqual(solve(198, "rob", [1, 2, 3, 1]), 4)
        self.assertEqual(solve(198, "rob", [2, 7, 9, 3, 1]), 12)
        self.assertEqual(solve(198, "rob", [2, 1, 1, 2]), 4)
        self.assertEqual(solve(198, "rob", [5]), 5)

    def test_790(self):
        # Official LeetCode examples and well-known values of the sequence 1, 2, 5, 11, 24, 53.
        self.assertEqual([solve(790, "numTilings", n) for n in range(1, 7)], [1, 2, 5, 11, 24, 53])
        self.assertEqual(solve(790, "numTilings", 30), 312342182)

    def test_62(self):
        self.assertEqual(solve(62, "uniquePaths", 3, 7), 28)
        self.assertEqual(solve(62, "uniquePaths", 3, 2), 3)
        self.assertEqual(solve(62, "uniquePaths", 1, 1), 1)

    def test_1143(self):
        self.assertEqual(solve(1143, "longestCommonSubsequence", "abcde", "ace"), 3)
        self.assertEqual(solve(1143, "longestCommonSubsequence", "abc", "abc"), 3)
        self.assertEqual(solve(1143, "longestCommonSubsequence", "abc", "def"), 0)

    def test_714(self):
        self.assertEqual(solve(714, "maxProfit", [1, 3, 2, 8, 4, 9], 2), 8)
        self.assertEqual(solve(714, "maxProfit", [1, 3, 7, 5, 10, 3], 3), 6)

    def test_72(self):
        self.assertEqual(solve(72, "minDistance", "horse", "ros"), 3)
        self.assertEqual(solve(72, "minDistance", "intention", "execution"), 5)
        self.assertEqual(solve(72, "minDistance", "", "abc"), 3)
        self.assertEqual(solve(72, "minDistance", "abc", ""), 3)


if __name__ == "__main__":
    unittest.main()
