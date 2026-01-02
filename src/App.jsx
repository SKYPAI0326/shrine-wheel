import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Settings, RotateCcw, RefreshCw, CheckSquare, Square } from 'lucide-react';

// --- 常量與配色 ---
const COLORS = [
  '#C8382F', // 鳥居紅 (Torii Red)
  '#F4F4F0', // 和紙白 (Washi White)
  '#D4AF37', // 金色 (Gold) - 用於特殊標記或邊框
];

const TEXT_COLORS = [
  '#FFFFFF', // 紅底白字
  '#3D2B1F', // 白底黑褐字
  '#3D2B1F', // 金底黑褐字
];

// 選項集 1: 傳統吉凶 (改為備用選項)
const FORTUNE_ITEMS = ['大吉', '吉', '中吉', '小吉', '末吉', '凶'];

// 選項集 2: 組別 (改為預設選項)
const DEFAULT_ITEMS = [
  '第一組', '第二組', '第三組', '第四組', '第五組', 
  '第六組', '第七組', '第八組', '第九組', '第十組'
];

export default function App() {
  // --- 狀態管理 ---
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  
  // 設定狀態
  const [inputMode, setInputMode] = useState('custom'); // 'custom' or 'range'
  const [customText, setCustomText] = useState(DEFAULT_ITEMS.join('\n'));
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(10);
  const [removeAfterWin, setRemoveAfterWin] = useState(false);

  // 用於重置的備份清單 (Source of Truth)
  const [originalItems, setOriginalItems] = useState(DEFAULT_ITEMS);
  
  // 音效/觸覺回饋 ref
  const wheelRef = useRef(null);

  // --- 輪盤邏輯 ---

  // 計算每個扇形的角度
  const segmentAngle = items.length > 0 ? 360 / items.length : 360;

  // 旋轉並抽選
  const handleSpin = () => {
    if (isSpinning || items.length === 0) return;

    setIsSpinning(true);
    setWinner(null);

    const minSpins = 5;
    const randomDegree = Math.floor(Math.random() * 360);
    const newRotation = rotation + (360 * minSpins) + randomDegree;
    
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      
      const normalizedRotation = newRotation % 360;
      const winningIndex = Math.floor(((360 - normalizedRotation) % 360) / segmentAngle);
      const actualIndex = winningIndex >= items.length ? 0 : winningIndex;
      
      setWinner(items[actualIndex]);
    }, 4000);
  };

  // 處理關閉結果視窗 (包含移除邏輯)
  const handleCloseWinner = () => {
    if (removeAfterWin && winner) {
      const newItems = items.filter(i => i !== winner);
      setItems(newItems);
    }
    setWinner(null);
  };

  // 重置/重新入籤 (Reload)
  const handleReloadItems = () => {
    setItems(originalItems);
    setRotation(0);
  };

  // --- 設定邏輯 ---

  const applySettings = () => {
    let newItems = [];
    if (inputMode === 'custom') {
      newItems = customText.split('\n').filter(line => line.trim() !== '');
    } else {
      const start = parseInt(rangeStart);
      const end = parseInt(rangeEnd);
      if (!isNaN(start) && !isNaN(end) && end >= start) {
        for (let i = start; i <= end; i++) {
          newItems.push(i.toString());
        }
      }
    }

    if (newItems.length > 0) {
      setItems(newItems);
      setOriginalItems(newItems);
      setShowSettings(false);
    }
  };

  // 取得 SVG 路徑
  const getCoordinatesForPercent = (percent) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  const MakeWheelPath = ({ percent }) => {
    const [startX, startY] = getCoordinatesForPercent(0);
    const [endX, endY] = getCoordinatesForPercent(percent);
    const largeArcFlag = percent > 0.5 ? 1 : 0;
    
    return (
      <path
        d={`M 0 0 L ${startX} ${startY} A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY} L 0 0`}
        fill="currentColor"
      />
    );
  };

  return (
    <div className="min-h-screen bg-[#FDFCF5] font-serif text-[#3D2B1F] flex flex-col items-center overflow-x-hidden relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{
             backgroundImage: `radial-gradient(#C8382F 1px, transparent 1px)`,
             backgroundSize: '20px 20px'
           }}>
      </div>

      {/* --- 頭部 --- */}
      <header className="w-full bg-[#C8382F] text-white py-4 shadow-lg relative z-10">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 border-2 border-white rounded-full flex items-center justify-center">
              <span className="text-lg font-bold">神</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-widest">御神籤輪盤</h1>
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-[#A62B22] rounded-full transition-colors"
          >
            <Settings className="w-6 h-6" />
          </button>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-2 bg-[#3D2B1F]"></div>
      </header>

      {/* --- 主舞台 --- */}
      <main className="flex-1 w-full max-w-md flex flex-col items-center justify-center p-4 relative z-0">
        
        {/* 神社繩結裝飾 */}
        <div className="w-full flex justify-center mb-6">
          <div className="relative">
            <div className="w-64 h-8 bg-[#EDD9A3] rounded-full border-2 border-[#D4AF37] shadow-inner flex items-center justify-center overflow-hidden">
               <div className="w-full h-full opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTAgMTBMMTAgME0wIDBMMTAgMTAiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIwLjUiLz48L3N2Zz4=')]"></div>
            </div>
            <div className="absolute top-6 left-8 w-6 h-10 bg-white shadow-md transform -skew-y-12 border border-gray-200"></div>
            <div className="absolute top-6 right-8 w-6 h-10 bg-white shadow-md transform skew-y-12 border border-gray-200"></div>
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-6 h-12 bg-white shadow-md border border-gray-200"></div>
          </div>
        </div>

        {/* --- 輪盤本體 --- */}
        <div className="relative w-80 h-80 md:w-96 md:h-96">
          <div className="absolute inset-[-10px] rounded-full border-4 border-[#3D2B1F] bg-[#5C4033] shadow-2xl"></div>
          
          <div className="absolute top-[-25px] left-1/2 -translate-x-1/2 z-20 filter drop-shadow-md">
            <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-[#C8382F]"></div>
          </div>

          <div 
            ref={wheelRef}
            className="w-full h-full rounded-full overflow-hidden border-4 border-[#D4AF37] bg-[#F4F4F0] relative shadow-inner"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning ? 'transform 4s cubic-bezier(0.1, 0.7, 0.1, 1)' : 'none',
            }}
          >
            {items.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center flex-col text-[#3D2B1F] opacity-50 transform rotate(90deg)">
                 <span className="text-4xl font-bold mb-2">空</span>
                 <span className="text-sm">籤筒已空</span>
              </div>
            ) : (
              <svg 
                viewBox="-1 -1 2 2" 
                className="w-full h-full transform -rotate-90"
              >
                {items.map((item, index) => {
                  const isSingle = items.length === 1;
                  const bgColor = COLORS[index % (items.length % 2 === 0 ? 2 : 3)];
                  
                  return (
                    <g key={index} style={{ transform: `rotate(${index * segmentAngle}deg)` }}>
                      {isSingle ? (
                         <circle cx="0" cy="0" r="1" fill={COLORS[0]} />
                      ) : (
                         <MakeWheelPath percent={1 / items.length} />
                      )}
                      
                       {!isSingle && (
                         <path 
                           d={`M 0 0 L ${Math.cos(0)} ${Math.sin(0)} A 1 1 0 ${1/items.length > 0.5 ? 1 : 0} 1 ${Math.cos(2*Math.PI/items.length)} ${Math.sin(2*Math.PI/items.length)} Z`} 
                           fill={bgColor} 
                         />
                       )}
                    </g>
                  );
                })}
              </svg>
            )}

            <div className="absolute inset-0 pointer-events-none">
              {items.map((item, index) => {
                const angle = index * segmentAngle + segmentAngle / 2;
                const textColor = TEXT_COLORS[index % (items.length % 2 === 0 ? 2 : 3)];
                
                // 判斷是否為 3 位數以內的數字 (例如 "1", "10", "100")
                // 這將啟用 text-combine-upright，讓數字橫向顯示
                const isNumericShort = /^\d{1,3}$/.test(item.trim());

                return (
                  <div
                    key={`text-${index}`}
                    className="absolute top-0 left-1/2 w-1 h-1/2 origin-bottom flex justify-center pt-4"
                    style={{
                      transform: `translateX(-50%) rotate(${angle}deg)`,
                    }}
                  >
                    <span 
                      className="whitespace-nowrap font-bold text-sm md:text-base writing-vertical" 
                      style={{ 
                        color: textColor,
                        writingMode: 'vertical-rl',
                        textOrientation: 'upright',
                        // 關鍵修正：如果是短數字，強制組合為單一字元寬度
                        textCombineUpright: isNumericShort ? 'all' : 'none',
                        WebkitTextCombine: isNumericShort ? 'all' : 'none', // Safari 支援
                        textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                      }}
                    >
                      {item.substring(0, 10)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-[#3D2B1F] rounded-full border-4 border-[#D4AF37] flex items-center justify-center shadow-lg z-10">
            <span className="text-[#D4AF37] font-bold text-xl">運</span>
          </div>
        </div>

        {/* 抽籤與重置按鈕區域 */}
        <div className="mt-10 flex flex-col items-center gap-4">
            {items.length === 0 ? (
                <button
                    onClick={handleReloadItems}
                    className="px-12 py-4 rounded-full text-xl font-bold tracking-widest shadow-xl bg-[#3D2B1F] text-[#D4AF37] hover:bg-[#5C4033] border-2 border-[#D4AF37] flex items-center gap-2 animate-bounce"
                >
                    <RefreshCw className="w-6 h-6" /> 重新入籤
                </button>
            ) : (
                <button
                    onClick={handleSpin}
                    disabled={isSpinning}
                    className={`px-12 py-4 rounded-full text-xl font-bold tracking-widest shadow-xl transition-all transform active:scale-95
                        ${isSpinning 
                        ? 'bg-gray-400 cursor-not-allowed text-gray-200' 
                        : 'bg-[#C8382F] text-white hover:bg-[#A62B22] hover:shadow-2xl border-2 border-[#D4AF37]'}`}
                >
                    {isSpinning ? '祈願中...' : '開始抽選'}
                </button>
            )}

            {/* 獨立的重置按鈕 */}
            {items.length > 0 && items.length < originalItems.length && !isSpinning && (
                <button 
                    onClick={handleReloadItems}
                    className="mt-2 px-6 py-2 rounded-full border-2 border-[#3D2B1F] text-[#3D2B1F] font-bold bg-[#F4F4F0] hover:bg-[#3D2B1F] hover:text-[#F4F4F0] transition-colors flex items-center gap-2 shadow-sm"
                >
                    <RotateCcw className="w-4 h-4" /> 
                    <span>重新入籤 (補回 {originalItems.length - items.length} 支)</span>
                </button>
            )}
        </div>

      </main>

      {/* --- 結果展示 (彈出視窗) --- */}
      {winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#F4F4F0] w-full max-w-sm rounded-lg overflow-hidden shadow-2xl transform transition-all animate-scale-up relative">
            <div className="h-4 bg-[#C8382F] w-full"></div>
            
            <div className="p-8 flex flex-col items-center text-center">
              <Sparkles className="text-[#D4AF37] w-12 h-12 mb-4 animate-spin-slow" />
              <h2 className="text-xl text-[#5C4033] mb-2 font-bold opacity-70">抽選結果</h2>
              <div className="my-4 p-6 border-4 border-[#3D2B1F] bg-white w-full relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 text-[#C8382F] font-bold text-sm">御神籤</div>
                <p className="text-4xl md:text-5xl font-black text-[#C8382F] break-words leading-tight">
                  {winner}
                </p>
              </div>
              
              {removeAfterWin ? (
                 <p className="text-[#5C4033] mt-2 text-sm font-medium flex items-center gap-1">
                    <CheckSquare className="w-4 h-4" /> 此籤將從籤筒中取出
                 </p>
              ) : (
                 <p className="text-[#5C4033] mt-2 text-sm">願神明保佑你</p>
              )}
              
              <button 
                onClick={handleCloseWinner}
                className="mt-8 px-6 py-2 border border-[#3D2B1F] text-[#3D2B1F] rounded hover:bg-[#3D2B1F] hover:text-white transition-colors"
              >
                收下籤詩
              </button>
            </div>
             <div className="h-2 bg-[#3D2B1F] w-full"></div>
          </div>
        </div>
      )}

      {/* --- 設定面板 (Modal) --- */}
      {showSettings && (
        <div className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full md:max-w-md md:rounded-xl rounded-t-xl p-6 shadow-2xl h-[85vh] md:h-auto flex flex-col">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Settings className="w-5 h-5" /> 選項設定
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-gray-800">
                ✕
              </button>
            </div>

            {/* 功能開關區域 */}
            <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
                 <label className="flex items-center justify-between cursor-pointer group">
                    <span className="flex flex-col">
                        <span className="font-bold text-[#3D2B1F]">抽出後移除選項</span>
                        <span className="text-xs text-gray-500">避免重複抽中相同的籤</span>
                    </span>
                    <div className="relative">
                        <input 
                            type="checkbox" 
                            className="sr-only" 
                            checked={removeAfterWin}
                            onChange={(e) => setRemoveAfterWin(e.target.checked)}
                        />
                        <div className={`block w-14 h-8 rounded-full transition-colors ${removeAfterWin ? 'bg-[#C8382F]' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${removeAfterWin ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                 </label>
            </div>

            {/* 模式切換 Tabs */}
            <div className="flex p-1 bg-gray-100 rounded-lg mb-4">
              <button 
                onClick={() => setInputMode('custom')}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${inputMode === 'custom' ? 'bg-white shadow text-[#C8382F]' : 'text-gray-500'}`}
              >
                手動輸入
              </button>
              <button 
                onClick={() => setInputMode('range')}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${inputMode === 'range' ? 'bg-white shadow text-[#C8382F]' : 'text-gray-500'}`}
              >
                數字範圍
              </button>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[150px]">
              {inputMode === 'custom' ? (
                <div className="h-full flex flex-col">
                  <label className="text-sm text-gray-600 mb-2">輸入選項 (每行一個)</label>
                  
                  {/* 快速填入按鈕區 */}
                  <div className="flex flex-wrap gap-2 mb-2">
                     <button 
                        onClick={() => setCustomText(FORTUNE_ITEMS.join('\n'))}
                        className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1 rounded-full transition-colors"
                     >
                        填入：吉凶
                     </button>
                     <button 
                        onClick={() => setCustomText(DEFAULT_ITEMS.join('\n'))}
                        className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1 rounded-full transition-colors"
                     >
                        填入：組別 (一至十)
                     </button>
                  </div>

                  <textarea
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    className="flex-1 w-full border rounded-lg p-3 focus:ring-2 focus:ring-[#C8382F] focus:outline-none resize-none bg-[#FDFCF5]"
                    placeholder="例如：&#10;拉麵&#10;壽司&#10;咖哩"
                  />
                  <div className="text-xs text-right text-gray-400 mt-1">預覽數量: {customText.split('\n').filter(l=>l.trim()).length}</div>
                </div>
              ) : (
                <div className="space-y-4 py-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">起始號碼</label>
                    <input 
                      type="number" 
                      value={rangeStart}
                      onChange={(e) => setRangeStart(e.target.value)}
                      className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-[#C8382F]"
                    />
                  </div>
                  <div className="flex justify-center">
                    <span className="text-gray-300">⬇ 至 ⬇</span>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">結束號碼</label>
                    <input 
                      type="number" 
                      value={rangeEnd}
                      onChange={(e) => setRangeEnd(e.target.value)}
                      className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-[#C8382F]"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex gap-3">
              <button 
                onClick={() => {
                  setItems(DEFAULT_ITEMS);
                  setOriginalItems(DEFAULT_ITEMS);
                  setCustomText(DEFAULT_ITEMS.join('\n'));
                  setShowSettings(false);
                }}
                className="px-4 py-3 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> 恢復預設
              </button>
              <button 
                onClick={applySettings}
                className="flex-1 px-4 py-3 rounded-lg bg-[#C8382F] text-white font-bold hover:bg-[#A62B22] shadow-md active:transform active:scale-95"
              >
                確認更新
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSS 動畫與樣式補充 */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;700;900&display=swap');
        
        body {
          font-family: 'Noto Serif TC', serif;
        }
        
        .writing-vertical {
          writing-mode: vertical-rl;
          text-orientation: upright;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scaleUp {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }

        .animate-scale-up {
          animation: scaleUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}