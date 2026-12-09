# problem: 338
class Solution:
    def countBits(self, n: int) -> List[int]:
        bits = [0] * (n + 1)
        for i in range(1, n + 1):
            bits[i] = bits[i >> 1] + (i & 1)
        return bits

# problem: 136
class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        result = 0
        for x in nums:
            result ^= x
        return result

# problem: 1318
class Solution:
    def minFlips(self, a: int, b: int, c: int) -> int:
        flips = 0
        for k in range(32):
            abit, bbit, cbit = (a >> k) & 1, (b >> k) & 1, (c >> k) & 1
            if cbit == 0:
                flips += abit + bbit
            elif abit == 0 and bbit == 0:
                flips += 1
        return flips

# problem: 208
class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word: str) -> None:
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def _walk(self, text: str):
        node = self.root
        for ch in text:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and "$" in node

    def startsWith(self, prefix: str) -> bool:
        return self._walk(prefix) is not None

# problem: 1268
class Solution:
    def suggestedProducts(self, products: List[str], searchWord: str) -> List[List[str]]:
        import bisect
        products = sorted(products)
        result = []
        prefix = ""
        for ch in searchWord:
            prefix += ch
            i = bisect.bisect_left(products, prefix)
            result.append([p for p in products[i:i + 3] if p.startswith(prefix)])
        return result

# problem: 435
class Solution:
    def eraseOverlapIntervals(self, intervals: List[List[int]]) -> int:
        intervals = sorted(intervals, key=lambda x: x[1])
        last_end = float("-inf")
        removed = 0
        for start, end in intervals:
            if start >= last_end:
                last_end = end
            else:
                removed += 1
        return removed

# problem: 452
class Solution:
    def findMinArrowShots(self, points: List[List[int]]) -> int:
        points = sorted(points, key=lambda x: x[1])
        arrows = 0
        last = float("-inf")
        for start, end in points:
            if start > last:
                arrows += 1
                last = end
        return arrows

# problem: 739
class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        answer = [0] * len(temperatures)
        stack = []
        for i, t in enumerate(temperatures):
            while stack and temperatures[stack[-1]] < t:
                j = stack.pop()
                answer[j] = i - j
            stack.append(i)
        return answer

# problem: 901
class StockSpanner:
    def __init__(self):
        self.stack = []

    def next(self, price: int) -> int:
        span = 1
        while self.stack and self.stack[-1][0] <= price:
            span += self.stack.pop()[1]
        self.stack.append((price, span))
        return span
