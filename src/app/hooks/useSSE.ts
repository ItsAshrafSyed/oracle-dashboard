"use client"
import { useEffect, useState } from "react"

export function useSSE<T = any>(url: string): T | null {
	const [data, setData] = useState<T | null>(null)

	useEffect(() => {
		const evtSource = new EventSource(url)
		evtSource.onmessage = (e) => {
			const parsed = JSON.parse(e.data)
			setData(parsed)
		}
		return () => evtSource.close()
	}, [url])

	return data
}
