/**
 * BODYVERSE - Chart.js React Wrapper Components
 * Clean dark-mode telemetry styling and safe chart instance lifecycle.
 */

window.BodyverseCharts = (function () {
  const { useEffect, useRef } = React;

  function BaseChart({ type, data, options, height = 240 }) {
    const canvasRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => {
      if (!canvasRef.current || !window.Chart) return;
      if (chartRef.current) {
        chartRef.current.destroy();
      }
      const ctx = canvasRef.current.getContext('2d');
      chartRef.current = new window.Chart(ctx, {
        type,
        data,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              labels: {
                color: '#cbd5e1',
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
                usePointStyle: true,
                boxWidth: 8
              }
            },
            tooltip: {
              backgroundColor: 'rgba(8, 15, 34, 0.94)',
              titleColor: '#f8fafc',
              bodyColor: '#cbd5e1',
              borderColor: 'rgba(56, 189, 248, 0.35)',
              borderWidth: 1,
              padding: 10,
              cornerRadius: 10
            }
          },
          ...options
        }
      });

      return () => {
        if (chartRef.current) {
          chartRef.current.destroy();
          chartRef.current = null;
        }
      };
    }, [type, JSON.stringify(data), JSON.stringify(options)]);

    return (
      <div style={{ height: `${height}px`, position: 'relative', width: '100%' }}>
        <canvas ref={canvasRef} />
      </div>
    );
  }

  function LineTrendChart({ labels, datasets, height = 250, yMax = 100 }) {
    const data = { labels, datasets };
    const options = {
      scales: {
        x: {
          grid: { color: 'rgba(148, 163, 184, 0.08)' },
          ticks: { color: '#94a3b8', font: { size: 11 } }
        },
        y: {
          min: 0,
          max: yMax,
          grid: { color: 'rgba(148, 163, 184, 0.08)' },
          ticks: { color: '#94a3b8', font: { size: 11 } }
        }
      }
    };
    return <BaseChart type="line" data={data} options={options} height={height} />;
  }

  function BarComparisonChart({ labels, datasets, height = 240, yMax }) {
    const data = { labels, datasets };
    const options = {
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#94a3b8', font: { size: 11 } }
        },
        y: {
          beginAtZero: true,
          ...(yMax ? { max: yMax } : {}),
          grid: { color: 'rgba(148, 163, 184, 0.08)' },
          ticks: { color: '#94a3b8', font: { size: 11 } }
        }
      }
    };
    return <BaseChart type="bar" data={data} options={options} height={height} />;
  }

  function RadarAlignmentChart({ labels, values, label = 'Current Alignment', height = 260 }) {
    const data = {
      labels,
      datasets: [
        {
          label,
          data: values,
          backgroundColor: 'rgba(34, 211, 238, 0.2)',
          borderColor: '#22d3ee',
          pointBackgroundColor: '#38bdf8',
          pointBorderColor: '#0f172a',
          borderWidth: 2
        }
      ]
    };
    const options = {
      scales: {
        r: {
          min: 0,
          max: 100,
          angleLines: { color: 'rgba(148, 163, 184, 0.14)' },
          grid: { color: 'rgba(148, 163, 184, 0.14)' },
          pointLabels: { color: '#cbd5e1', font: { size: 11, weight: '600' } },
          ticks: { display: false, stepSize: 25 }
        }
      }
    };
    return <BaseChart type="radar" data={data} options={options} height={height} />;
  }

  return { LineTrendChart, BarComparisonChart, RadarAlignmentChart };
})();
