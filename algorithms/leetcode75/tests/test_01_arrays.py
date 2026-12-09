import unittest
from harness import solve


class TestArrays(unittest.TestCase):
    def test_1768(self):
        self.assertEqual(solve(1768, "mergeAlternately", "abc", "pqr"), "apbqcr")
        self.assertEqual(solve(1768, "mergeAlternately", "ab", "pqrs"), "apbqrs")
        self.assertEqual(solve(1768, "mergeAlternately", "abcd", "pq"), "apbqcd")

    def test_1071(self):
        self.assertEqual(solve(1071, "gcdOfStrings", "ABCABC", "ABC"), "ABC")
        self.assertEqual(solve(1071, "gcdOfStrings", "ABABAB", "ABAB"), "AB")
        self.assertEqual(solve(1071, "gcdOfStrings", "LEET", "CODE"), "")

    def test_1431(self):
        self.assertEqual(solve(1431, "kidsWithCandies", [2, 3, 5, 1, 3], 3), [True, True, True, False, True])
        self.assertEqual(solve(1431, "kidsWithCandies", [4, 2, 1, 1, 2], 1), [True, False, False, False, False])

    def test_605(self):
        self.assertTrue(solve(605, "canPlaceFlowers", [1, 0, 0, 0, 1], 1))
        self.assertFalse(solve(605, "canPlaceFlowers", [1, 0, 0, 0, 1], 2))
        self.assertTrue(solve(605, "canPlaceFlowers", [0], 1))
        self.assertTrue(solve(605, "canPlaceFlowers", [0, 0, 1, 0, 0], 2))

    def test_345(self):
        self.assertEqual(solve(345, "reverseVowels", "IceCreAm"), "AceCreIm")
        self.assertEqual(solve(345, "reverseVowels", "leetcode"), "leotcede")
        self.assertEqual(solve(345, "reverseVowels", "bcd"), "bcd")

    def test_151(self):
        self.assertEqual(solve(151, "reverseWords", "the sky is blue"), "blue is sky the")
        self.assertEqual(solve(151, "reverseWords", "  hello world  "), "world hello")
        self.assertEqual(solve(151, "reverseWords", "a good   example"), "example good a")

    def test_238(self):
        self.assertEqual(solve(238, "productExceptSelf", [1, 2, 3, 4]), [24, 12, 8, 6])
        self.assertEqual(solve(238, "productExceptSelf", [-1, 1, 0, -3, 3]), [0, 0, 9, 0, 0])
        self.assertEqual(solve(238, "productExceptSelf", [0, 0]), [0, 0])

    def test_334(self):
        self.assertTrue(solve(334, "increasingTriplet", [1, 2, 3, 4, 5]))
        self.assertFalse(solve(334, "increasingTriplet", [5, 4, 3, 2, 1]))
        self.assertTrue(solve(334, "increasingTriplet", [2, 1, 5, 0, 4, 6]))
        self.assertFalse(solve(334, "increasingTriplet", [1, 1, 1, 1]))

    def test_443(self):
        chars = list("aabbccc")
        n = solve(443, "compress", chars)
        self.assertEqual(chars[:n], list("a2b2c3"))
        chars = list("a")
        self.assertEqual(solve(443, "compress", chars), 1)
        chars = list("abbbbbbbbbbbb")
        n = solve(443, "compress", chars)
        self.assertEqual(chars[:n], ["a", "b", "1", "2"])


if __name__ == "__main__":
    unittest.main()
