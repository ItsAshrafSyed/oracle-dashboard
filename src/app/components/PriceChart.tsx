"use client"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { TooltipProps } from "recharts"

const CustomTooltip = (props: TooltipProps<number, string>) => {
	const { active, payload } = props as {
		active?: boolean
		payload?: { dataKey: string; value: number }[]
	}

	if (active && payload && payload.length > 1) {
		const internal = payload.find((p) => p.dataKey === "internal")?.value
		const pyth = payload.find((p) => p.dataKey === "pyth")?.value
		const diff = internal !== undefined && pyth !== undefined ? internal - pyth : undefined

		return (
			<div className="bg-[#1e1e22] p-2 rounded text-white text-xs shadow-md">
				<div>Internal: {internal?.toFixed(6)}</div>
				<div>Pyth: {pyth?.toFixed(6)}</div>
				{diff !== undefined && <div>Diff: {diff.toFixed(6)}</div>}
			</div>
		)
	}
	return null
}

export function PriceChart({
	token,
	data,
	series,
}: {
	token: string
	data: any[]
	series: { key: string; color: string }[]
}) {
	return (
		<div className="bg-[#0e0e11] rounded-xl p-4 shadow-md">
			<h2 className="text-white text-sm mb-2">{token}</h2>
			<ResponsiveContainer width="100%" height={200}>
				<LineChart data={data}>
					{/* <XAxis dataKey="time" /> */}
					<YAxis
						width={100}
						domain={[(dataMin: number) => dataMin * 0.9999, (dataMax: number) => dataMax * 1.0001]}
						tickFormatter={(value) => value.toFixed(4)}
					/>
					<Tooltip content={<CustomTooltip />} />
					<Line type="monotone" dataKey="internal" stroke="#34d399" strokeWidth={2} dot={false} />
					<Line type="monotone" dataKey="pyth" stroke="#7c3aed" strokeWidth={2} dot={false} />
					{/* <Line type="monotone" dataKey="diff" stroke="#f43f5e" strokeWidth={1} dot={false} /> */}
				</LineChart>
			</ResponsiveContainer>
		</div>
	)
}
