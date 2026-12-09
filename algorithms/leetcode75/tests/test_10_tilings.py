import unittest
from harness import solve


def enumerate_tilings(n):
    """Count 2 x n tilings with dominoes and L-trominoes by exhaustive placement.

    Independent of the dp recurrence: fills the first empty cell (column-major)
    with every piece shape that fits, and counts complete fillings.
    """
    grid = [[False] * n for _ in range(2)]
    # Each shape is a list of (row, col) offsets anchored on the first empty cell,
    # which is the top-most, left-most uncovered cell in column-major order.
    shapes = [
        [(0, 0), (1, 0)],                  # vertical domino
        [(0, 0), (0, 1)],                  # horizontal domino
        [(0, 0), (0, 1), (1, 0)],          # tromino anchored on the top cell: top row + cell below
        [(0, 0), (0, 1), (1, 1)],          # tromino anchored on the top cell: top row + bottom-right
        [(0, 0), (1, 0), (1, 1)],          # tromino anchored on the top cell: column + bottom-right
        [(0, 0), (0, 1), (-1, 1)],         # tromino anchored on the bottom cell: reaches up into next column
    ]

    def first_empty():
        for c in range(n):
            for r in range(2):
                if not grid[r][c]:
                    return r, c
        return None

    def go():
        spot = first_empty()
        if spot is None:
            return 1
        r0, c0 = spot
        total = 0
        for shape in shapes:
            cells = [(r0 + dr, c0 + dc) for dr, dc in shape]
            if all(0 <= r < 2 and 0 <= c < n and not grid[r][c] for r, c in cells):
                for r, c in cells:
                    grid[r][c] = True
                total += go()
                for r, c in cells:
                    grid[r][c] = False
        return total

    return go()


class TestTilings(unittest.TestCase):
    def test_790_matches_exhaustive_enumeration(self):
        for n in range(1, 11):
            self.assertEqual(solve(790, "numTilings", n), enumerate_tilings(n), n)

    def test_790_official_examples(self):
        self.assertEqual(solve(790, "numTilings", 3), 5)
        self.assertEqual(solve(790, "numTilings", 1), 1)

    def test_790_modulo(self):
        self.assertEqual(solve(790, "numTilings", 30), 312342182)
        self.assertLess(solve(790, "numTilings", 1000), 10**9 + 7)


if __name__ == "__main__":
    unittest.main()
