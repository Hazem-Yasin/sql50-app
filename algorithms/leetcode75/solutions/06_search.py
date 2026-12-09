# problem: 215
class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        import heapq
        heap = []
        for x in nums:
            heapq.heappush(heap, x)
            if len(heap) > k:
                heapq.heappop(heap)
        return heap[0]

# problem: 2336
class SmallestInfiniteSet:
    def __init__(self):
        import heapq
        self.heapq = heapq
        self.next_value = 1
        self.heap = []
        self.in_heap = set()

    def popSmallest(self) -> int:
        if self.heap:
            value = self.heapq.heappop(self.heap)
            self.in_heap.discard(value)
            return value
        value = self.next_value
        self.next_value += 1
        return value

    def addBack(self, num: int) -> None:
        if num < self.next_value and num not in self.in_heap:
            self.heapq.heappush(self.heap, num)
            self.in_heap.add(num)

# problem: 2542
class Solution:
    def maxScore(self, nums1: List[int], nums2: List[int], k: int) -> int:
        import heapq
        pairs = sorted(zip(nums1, nums2), key=lambda p: -p[1])
        heap, total, best = [], 0, 0
        for a, b in pairs:
            heapq.heappush(heap, a)
            total += a
            if len(heap) > k:
                total -= heapq.heappop(heap)
            if len(heap) == k:
                best = max(best, total * b)
        return best

# problem: 2462
class Solution:
    def totalCost(self, costs: List[int], k: int, candidates: int) -> int:
        import heapq
        n = len(costs)
        front = [(costs[i], i) for i in range(min(candidates, n))]
        back = [(costs[i], i) for i in range(max(candidates, n - candidates), n)]
        heapq.heapify(front)
        heapq.heapify(back)
        left, right = len(front), n - len(back) - 1
        total = 0
        for _ in range(k):
            if not back or (front and front[0] <= back[0]):
                cost, _i = heapq.heappop(front)
                if left <= right:
                    heapq.heappush(front, (costs[left], left))
                    left += 1
            else:
                cost, _i = heapq.heappop(back)
                if left <= right:
                    heapq.heappush(back, (costs[right], right))
                    right -= 1
            total += cost
        return total

# problem: 374
class Solution:
    def guessNumber(self, n: int) -> int:
        lo, hi = 1, n
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            result = guess(mid)
            if result == 0:
                return mid
            if result < 0:
                hi = mid - 1
            else:
                lo = mid + 1
        return -1

# problem: 2300
class Solution:
    def successfulPairs(self, spells: List[int], potions: List[int], success: int) -> List[int]:
        import bisect
        potions = sorted(potions)
        m = len(potions)
        result = []
        for spell in spells:
            needed = -(-success // spell)
            result.append(m - bisect.bisect_left(potions, needed))
        return result

# problem: 162
class Solution:
    def findPeakElement(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < nums[mid + 1]:
                lo = mid + 1
            else:
                hi = mid
        return lo

# problem: 875
class Solution:
    def minEatingSpeed(self, piles: List[int], h: int) -> int:
        lo, hi = 1, max(piles)
        while lo < hi:
            mid = (lo + hi) // 2
            hours = sum(-(-pile // mid) for pile in piles)
            if hours <= h:
                hi = mid
            else:
                lo = mid + 1
        return lo

# problem: 17
class Solution:
    def letterCombinations(self, digits: str) -> List[str]:
        if not digits:
            return []
        letters = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl",
                   "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
        result = []
        def go(i, path):
            if i == len(digits):
                result.append("".join(path))
                return
            for ch in letters[digits[i]]:
                path.append(ch)
                go(i + 1, path)
                path.pop()
        go(0, [])
        return result

# problem: 216
class Solution:
    def combinationSum3(self, k: int, n: int) -> List[List[int]]:
        result = []
        def go(start, path, remaining):
            if len(path) == k:
                if remaining == 0:
                    result.append(path[:])
                return
            for x in range(start, 10):
                if x > remaining:
                    break
                path.append(x)
                go(x + 1, path, remaining - x)
                path.pop()
        go(1, [], n)
        return result
