# problem: 841
class Solution:
    def canVisitAllRooms(self, rooms: List[List[int]]) -> bool:
        seen = {0}
        stack = [0]
        while stack:
            for key in rooms[stack.pop()]:
                if key not in seen:
                    seen.add(key)
                    stack.append(key)
        return len(seen) == len(rooms)

# problem: 547
class Solution:
    def findCircleNum(self, isConnected: List[List[int]]) -> int:
        n = len(isConnected)
        seen = [False] * n
        def dfs(city):
            seen[city] = True
            for other in range(n):
                if isConnected[city][other] and not seen[other]:
                    dfs(other)
        provinces = 0
        for city in range(n):
            if not seen[city]:
                provinces += 1
                dfs(city)
        return provinces

# problem: 1466
class Solution:
    def minReorder(self, n: int, connections: List[List[int]]) -> int:
        graph = [[] for _ in range(n)]
        for a, b in connections:
            graph[a].append((b, 1))
            graph[b].append((a, 0))
        seen = {0}
        stack = [0]
        flips = 0
        while stack:
            city = stack.pop()
            for nxt, needs_flip in graph[city]:
                if nxt not in seen:
                    seen.add(nxt)
                    flips += needs_flip
                    stack.append(nxt)
        return flips

# problem: 399
class Solution:
    def calcEquation(self, equations: List[List[str]], values: List[float], queries: List[List[str]]) -> List[float]:
        graph = {}
        for (a, b), v in zip(equations, values):
            graph.setdefault(a, {})[b] = v
            graph.setdefault(b, {})[a] = 1 / v
        def evaluate(start, end):
            if start not in graph or end not in graph:
                return -1.0
            seen = {start}
            stack = [(start, 1.0)]
            while stack:
                node, product = stack.pop()
                if node == end:
                    return product
                for nxt, weight in graph[node].items():
                    if nxt not in seen:
                        seen.add(nxt)
                        stack.append((nxt, product * weight))
            return -1.0
        return [evaluate(a, b) for a, b in queries]

# problem: 1926
class Solution:
    def nearestExit(self, maze: List[List[str]], entrance: List[int]) -> int:
        from collections import deque
        rows, cols = len(maze), len(maze[0])
        start = tuple(entrance)
        queue = deque([(start[0], start[1], 0)])
        seen = {start}
        while queue:
            r, c, steps = queue.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] == "." and (nr, nc) not in seen:
                    if nr in (0, rows - 1) or nc in (0, cols - 1):
                        return steps + 1
                    seen.add((nr, nc))
                    queue.append((nr, nc, steps + 1))
        return -1

# problem: 994
class Solution:
    def orangesRotting(self, grid: List[List[int]]) -> int:
        from collections import deque
        rows, cols = len(grid), len(grid[0])
        g = [row[:] for row in grid]
        queue = deque()
        fresh = 0
        for r in range(rows):
            for c in range(cols):
                if g[r][c] == 2:
                    queue.append((r, c))
                elif g[r][c] == 1:
                    fresh += 1
        minutes = 0
        while queue and fresh:
            minutes += 1
            for _ in range(len(queue)):
                r, c = queue.popleft()
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and g[nr][nc] == 1:
                        g[nr][nc] = 2
                        fresh -= 1
                        queue.append((nr, nc))
        return minutes if fresh == 0 else -1
