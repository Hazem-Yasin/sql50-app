"""Cross-check selected solutions against independent brute-force implementations."""
import random
import unittest
from itertools import combinations
from harness import solve


class TestAgainstBruteForce(unittest.TestCase):
    def setUp(self):
        random.seed(75)

    def test_238_product_except_self(self):
        for _ in range(200):
            nums = [random.randint(-4, 4) for _ in range(random.randint(2, 8))]
            expected = []
            for i in range(len(nums)):
                p = 1
                for j, x in enumerate(nums):
                    if j != i:
                        p *= x
                expected.append(p)
            self.assertEqual(solve(238, "productExceptSelf", nums), expected, nums)

    def test_11_container(self):
        for _ in range(200):
            h = [random.randint(0, 9) for _ in range(random.randint(2, 9))]
            best = max(min(h[i], h[j]) * (j - i) for i, j in combinations(range(len(h)), 2))
            self.assertEqual(solve(11, "maxArea", h), best, h)

    def test_1679_pairs(self):
        for _ in range(200):
            nums = [random.randint(1, 6) for _ in range(random.randint(1, 9))]
            k = random.randint(2, 12)
            pool, pairs = list(nums), 0
            for x in sorted(nums):
                if x in pool and (k - x) in pool and (x != k - x or pool.count(x) > 1):
                    pool.remove(x)
                    pool.remove(k - x)
                    pairs += 1
            self.assertEqual(solve(1679, "maxOperations", nums, k), pairs, (nums, k))

    def test_1004_longest_ones(self):
        for _ in range(200):
            nums = [random.randint(0, 1) for _ in range(random.randint(1, 10))]
            k = random.randint(0, 3)
            best = 0
            for i in range(len(nums)):
                for j in range(i, len(nums)):
                    if nums[i:j + 1].count(0) <= k:
                        best = max(best, j - i + 1)
            self.assertEqual(solve(1004, "longestOnes", nums, k), best, (nums, k))

    def test_1143_lcs(self):
        def lcs(a, b):
            best = 0
            for r in range(len(a) + 1):
                for sub in combinations(a, r):
                    it = iter(b)
                    if all(ch in it for ch in sub):
                        best = max(best, r)
            return best
        for _ in range(100):
            a = "".join(random.choice("abc") for _ in range(random.randint(0, 6)))
            b = "".join(random.choice("abc") for _ in range(random.randint(0, 6)))
            self.assertEqual(solve(1143, "longestCommonSubsequence", a, b), lcs(a, b), (a, b))

    def test_72_edit_distance(self):
        from functools import lru_cache
        for _ in range(100):
            a = "".join(random.choice("abc") for _ in range(random.randint(0, 6)))
            b = "".join(random.choice("abc") for _ in range(random.randint(0, 6)))
            @lru_cache(None)
            def d(i, j):
                if i == 0: return j
                if j == 0: return i
                if a[i - 1] == b[j - 1]: return d(i - 1, j - 1)
                return 1 + min(d(i - 1, j), d(i, j - 1), d(i - 1, j - 1))
            self.assertEqual(solve(72, "minDistance", a, b), d(len(a), len(b)), (a, b))

    def test_198_house_robber(self):
        for _ in range(200):
            nums = [random.randint(0, 9) for _ in range(random.randint(1, 10))]
            best = 0
            for mask in range(1 << len(nums)):
                if mask & (mask >> 1):
                    continue
                best = max(best, sum(nums[i] for i in range(len(nums)) if mask >> i & 1))
            self.assertEqual(solve(198, "rob", nums), best, nums)

    def test_790_tilings(self):
        # Known values of the 2 x n domino-and-tromino tiling sequence (OEIS A001045-style, as on LeetCode).
        known = {1: 1, 2: 2, 3: 5, 4: 11, 5: 24, 6: 53, 7: 117, 8: 258, 30: 312342182}
        for n, v in known.items():
            self.assertEqual(solve(790, "numTilings", n), v, n)

    def test_435_intervals(self):
        for _ in range(150):
            iv = []
            for _ in range(random.randint(1, 7)):
                s = random.randint(0, 8)
                iv.append([s, s + random.randint(1, 4)])
            best = 0
            for mask in range(1 << len(iv)):
                chosen = sorted((iv[i] for i in range(len(iv)) if mask >> i & 1), key=lambda x: x[1])
                if all(chosen[i][1] <= chosen[i + 1][0] for i in range(len(chosen) - 1)):
                    best = max(best, len(chosen))
            self.assertEqual(solve(435, "eraseOverlapIntervals", [x[:] for x in iv]), len(iv) - best, iv)


if __name__ == "__main__":
    unittest.main()
