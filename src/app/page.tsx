"use client"
import { useSSE } from "./hooks/useSSE"
import { useEffect, useRef, useState } from "react"
import { PriceChart } from "./components/PriceChart"

type StreamData = Record<
	string,
	{
		internal?: number
		pyth?: number
		diff?: number
		diffPercent?: number
		maxDiffPercent?: number
	}
>

export default function Home() {
	const data = useSSE<StreamData>(process.env.NEXT_PUBLIC_STREAM_URL as string)
	const [history, setHistory] = useState<Record<string, any[]>>({})
	const lastUpdated = useRef(Date.now())

	useEffect(() => {
		if (data) {
			setHistory((prevHistory) => {
				const updatedHistory = { ...prevHistory }

				Object.entries(data).forEach(([symbol, priceData]) => {
					if (!updatedHistory[symbol]) {
						updatedHistory[symbol] = []
					}
					const lastEntry = updatedHistory[symbol][updatedHistory[symbol].length - 1]
					if (
						!lastEntry ||
						lastEntry.internal !== priceData.internal ||
						lastEntry.pyth !== priceData.pyth
					) {
						updatedHistory[symbol] = [
							...updatedHistory[symbol].slice(-30),
							{
								time: new Date().toISOString(),
								internal: priceData.internal,
								pyth: priceData.pyth,
								diff: priceData.diff,
								diffPercent: priceData.diffPercent,
							},
						]
					}
				})

				return updatedHistory
			})
			lastUpdated.current = Date.now()
		}
	}, [data])

	return (
		<div className="min-h-screen bg-black text-white p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
			<div className="col-span-1 md:col-span-2 mb-4">
				<div className="flex gap-4 text-sm text-gray-300">
					<div className="flex items-center gap-2">
						<div className="w-4 h-2 bg-[#34d399] rounded" />
						Internal
					</div>
					<div className="flex items-center gap-2">
						<div className="w-4 h-2 bg-[#7c3aed] rounded" />
						Pyth
					</div>
				</div>
			</div>
			{Object.entries(history).map(([symbol, priceHistory]) => {
				return (
					<div key={symbol}>
						<h1 className="text-2xl font-bold mb-1">{symbol}</h1>
						<div className="text-xs text-yellow-300 text-right mb-1">
							Max Δ% (60m):
							{priceHistory.length > 0 && data ? data[symbol]?.maxDiffPercent?.toFixed(6) : "N/A"}
						</div>
						<div className="flex flex-row gap-4 text-sm text-gray-300 mb-4">
							<div>
								<span className="text-white">Last updated:</span>{" "}
								{new Date(lastUpdated.current).toLocaleTimeString()}
							</div>
							<div>
								<span className="text-[#34d399]">Internal:</span>{" "}
								<span className="text-white">
									{priceHistory[priceHistory.length - 1]?.internal?.toFixed(6) ?? "N/A"}
								</span>
							</div>
							<div>
								<span className="text-[#7c3aed]">Pyth:</span>{" "}
								<span className="text-white">
									{priceHistory[priceHistory.length - 1]?.pyth?.toFixed(6) ?? "N/A"}
								</span>
							</div>
							<div>
								<span className="text-red-400">Difference:</span>{" "}
								<span className="text-white">
									{priceHistory[priceHistory.length - 1]?.diff?.toFixed(6) ?? "N/A"}
								</span>{" "}
								(
								<span className="text-white">
									{priceHistory[priceHistory.length - 1]?.diffPercent?.toFixed(6) ?? "N/A"}%
								</span>
								)
							</div>
						</div>
						<PriceChart
							token={symbol}
							data={priceHistory}
							series={[
								{ key: "internal", color: "#34d399" },
								{ key: "pyth", color: "#7c3aed" },
							]}
						/>
					</div>
				)
			})}
		</div>
	)
}
