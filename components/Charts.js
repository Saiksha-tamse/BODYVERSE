/**
 * BODYVERSE - Theme-Aware Chart.js Wrappers
 * Automatically adapts colors for Light Mode and Dark Mode.
 */

window.BodyverseCharts = (function () {
  const { useEffect, useRef } = React;

  function BaseChart({ type, data, options, height = 220, theme = 'light' }) {
    const canvasRef = useRef(null);
    const chartRef = useRef(null);
    const isDark = theme === 'dark';

    useEffect(() => {
      if (!canvasRef.current || !window.Chart) return;
      if (chartRef.current) {
        chartRef.current.destroy();
      }
      const ctx = canvasRef.current.getContext('2d');
      const legendColor = isDark ? '#F4F3FA' : '#171B35';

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
                color: legendColor,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '600' },
                usePointStyle: true,
                boxWidth: 8
              }
            },
            tooltip: {
              backgroundColor: isDark ? '#293451' : '#171B35',
              titleColor: '#F4F3FA',
              bodyColor: '#E2E8F0',
              borderColor: '#35C6B0',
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
    }, [type, theme, JSON.stringify(data), JSON.stringify(options)]);

    return (
      <div style={{ height: `${height}px`, position: 'relative', width: '100%' }}>
        <canvas ref={canvasRef} />
      </div>
    );
  }

  function LineTrendChart({ labels, datasets, height = 220, yMax, yMin = 0, theme = 'light' }) {
    const isDark = theme === 'dark';
    const gridColor = isDark ? 'rgba(169, 154, 239, 0.14)' : 'rgba(23, 27, 53, 0.08)';
    const tickColor = isDark ? '#C2C5E2' : '#52597A';

    const data = { labels, datasets };
    const options = {
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: tickColor, font: { size: 11 } }
        },
        y: {
          min: yMin,
          ...(yMax !== undefined ? { max: yMax } : {}),
          grid: { color: gridColor },
          ticks: { color: tickColor, font: { size: 11 } }
        }
      }
    };
    return <BaseChart type="line" data={data} options={options} height={height} theme={theme} />;
  }

  function BarComparisonChart({ labels, datasets, height = 220, yMax, theme = 'light' }) {
    const isDark = theme === 'dark';
    const gridColor = isDark ? 'rgba(169, 154, 239, 0.14)' : 'rgba(23, 27, 53, 0.08)';
    const tickColor = isDark ? '#C2C5E2' : '#52597A';

    const data = { labels, datasets };
    const options = {
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: tickColor, font: { size: 11 } }
        },
        y: {
          beginAtZero: true,
          ...(yMax !== undefined ? { max: yMax } : {}),
          grid: { color: gridColor },
          ticks: { color: tickColor, font: { size: 11 } }
        }
      }
    };
    return <BaseChart type="bar" data={data} options={options} height={height} theme={theme} />;
  }

  return { LineTrendChart, BarComparisonChart };
})();
