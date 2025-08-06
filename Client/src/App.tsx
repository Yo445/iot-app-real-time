import React, { useEffect, useState, useRef } from "react";
import Chart from "chart.js/auto";

interface SensorData {
  temperature: number;
  humidity: number;
  time: number;
}

const App: React.FC = () => {
  const [data, setData] = useState<SensorData[]>([]);
  const chartRef = useRef<Chart<"line"> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");

    ws.onmessage = (e: MessageEvent<string>) => {
      const d: SensorData = JSON.parse(e.data);
      setData((prev) => [...prev.slice(-19), d]);
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    if (canvasRef.current && !chartRef.current && data.length) {
      const ctx = canvasRef.current.getContext("2d");
      if (!ctx) return;

      chartRef.current = new Chart(ctx, {
        type: "line",
        data: {
          labels: data.map((d) => new Date(d.time).toLocaleTimeString()),
          datasets: [
            {
              label: "Temp (°C)",
              data: data.map((d) => d.temperature),
              borderColor: "red",
            },
            {
              label: "Humidity (%)",
              data: data.map((d) => d.humidity),
              borderColor: "blue",
            },
          ],
        },
        options: {
          animation: false,
        },
      });
    }

    if (chartRef.current) {
      chartRef.current.data.labels = data.map((d) =>
        new Date(d.time).toLocaleTimeString()
      );
      chartRef.current.data.datasets[0].data = data.map((d) => d.temperature);
      chartRef.current.data.datasets[1].data = data.map((d) => d.humidity);
      chartRef.current.update("none");
    }
  }, [data]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-3xl">
        <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">
          IoT Dashboard - Real-Time Chart
        </h2>
        <div className="overflow-x-auto">
          <canvas ref={canvasRef} id="myChart" className="w-full h-96"></canvas>
        </div>
      </div>
    </div>
  );
};

export default App;
