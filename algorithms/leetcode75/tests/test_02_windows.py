import unittest
from harness import solve


class TestWindows(unittest.TestCase):
    def test_283(self):
        nums = [0, 1, 0, 3, 12]
        solve(283, "moveZeroes", nums)
        self.assertEqual(nums, [1, 3, 12, 0, 0])
        nums = [0]
        solve(283, "moveZeroes", nums)
        self.assertEqual(nums, [0])

    def test_392(self):
        self.assertTrue(solve(392, "isSubsequence", "abc", "ahbgdc"))
        self.assertFalse(solve(392, "isSubsequence", "axc", "ahbgdc"))
        self.assertTrue(solve(392, "isSubsequence", "", "abc"))

    def test_11(self):
        self.assertEqual(solve(11, "maxArea", [1, 8, 6, 2, 5, 4, 8, 3, 7]), 49)
        self.assertEqual(solve(11, "maxArea", [1, 1]), 1)

    def test_1679(self):
        self.assertEqual(solve(1679, "maxOperations", [1, 2, 3, 4], 5), 2)
        self.assertEqual(solve(1679, "maxOperations", [3, 1, 3, 4, 3], 6), 1)
        self.assertEqual(solve(1679, "maxOperations", [2, 2, 2], 4), 1)

    def test_643(self):
        self.assertAlmostEqual(solve(643, "findMaxAverage", [1, 12, -5, -6, 50, 3], 4), 12.75)
        self.assertEqual(solve(643, "findMaxAverage", [5], 1), 5)
        self.assertEqual(solve(643, "findMaxAverage", [-1], 1), -1)

    def test_1456(self):
        self.assertEqual(solve(1456, "maxVowels", "abciiidef", 3), 3)
        self.assertEqual(solve(1456, "maxVowels", "aeiou", 2), 2)
        self.assertEqual(solve(1456, "maxVowels", "leetcode", 3), 2)

    def test_1004(self):
        self.assertEqual(solve(1004, "longestOnes", [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2), 6)
        self.assertEqual(solve(1004, "longestOnes", [0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3), 10)

    def test_1493(self):
        self.assertEqual(solve(1493, "longestSubarray", [1, 1, 0, 1]), 3)
        self.assertEqual(solve(1493, "longestSubarray", [0, 1, 1, 1, 0, 1, 1, 0, 1]), 5)
        self.assertEqual(solve(1493, "longestSubarray", [1, 1, 1]), 2)

    def test_1732(self):
        self.assertEqual(solve(1732, "largestAltitude", [-5, 1, 5, 0, -7]), 1)
        self.assertEqual(solve(1732, "largestAltitude", [-4, -3, -2, -1, 4, 3, 2]), 0)

    def test_724(self):
        self.assertEqual(solve(724, "pivotIndex", [1, 7, 3, 6, 5, 6]), 3)
        self.assertEqual(solve(724, "pivotIndex", [1, 2, 3]), -1)
        self.assertEqual(solve(724, "pivotIndex", [2, 1, -1]), 0)


if __name__ == "__main__":
    unittest.main()
