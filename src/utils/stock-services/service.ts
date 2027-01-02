import {
  ChessMove,
  mapStockfishLevel,
  StockfishResponse,
} from "@/types/stockfish";

interface StockfishOnlineResponse {
  success: boolean;
  bestmove?: string;
  evaluation?: number | null;
  mate?: number | null;
  continuation?: string;
  error?: string;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function getFromStockfishOnline(
  fen: string,
  depth: number
): Promise<string | null> {
  const safeDepth = Math.max(6, Math.min(15, depth));
  const params = new URLSearchParams({
    fen,
    depth: String(safeDepth),
  });
  const response = await fetchWithTimeout(
    `https://stockfish.online/api/s/v2.php?${params.toString()}`,
    { method: "GET" }
  );
  if (!response.ok) return null;
  const data: StockfishOnlineResponse = await response.json();
  if (!data.success || !data.bestmove) return null;

  const match = data.bestmove.match(
    /^bestmove\s+([a-h][1-8][a-h][1-8][qrbn]?)/i
  );
  return match ? match[1] : null;
}

async function getFromChessApiFallback(
  fen: string,
  depth: number
): Promise<string | null> {
  const response = await fetchWithTimeout("https://chess-api.com/v1", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fen, depth }),
  });
  if (!response.ok) return null;
  const data: StockfishResponse = await response.json();
  return data.move || null;
}

function moveFromStockfishString(move: string | null): ChessMove {
  if (!move) {
    return {
      prevX: -1,
      prevY: -1,
      newX: -1,
      newY: -1,
      promotedPiece: null,
    };
  }

  const prevY = move.charCodeAt(0) - "a".charCodeAt(0);
  const prevX = 8 - Number(move[1]);
  const newY = move.charCodeAt(2) - "a".charCodeAt(0);
  const newX = 8 - Number(move[3]);
  const promotedPiece = move[4] ? move[4] : null;

  return {
    prevX,
    prevY,
    newX,
    newY,
    promotedPiece,
  };
}

export async function GetBestMove(
  fen: string,
  stockfishLevel: number
): Promise<ChessMove> {
  const depth = mapStockfishLevel(stockfishLevel);

  try {
    const move = await getFromStockfishOnline(fen, depth);
    if (move) return moveFromStockfishString(move);
  } catch (err) {
    console.warn("stockfish.online request failed, trying fallback:", err);
  }

  try {
    const fallbackMove = await getFromChessApiFallback(fen, depth);
    if (fallbackMove) return moveFromStockfishString(fallbackMove);
  } catch (err) {
    console.error("chess-api.com fallback failed:", err);
  }

  return moveFromStockfishString(null);
}
