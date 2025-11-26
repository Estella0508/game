<!-- src/App.vue -->
<script setup>
import { ref, computed } from 'vue';
import { useGameStore } from './stores/gameStore';

const store = useGameStore();

const auctionBidInput = ref(store.auction.currentBid + 10);
const auctionBidderId = ref(store.players[0].id); 

function handleBid() {
    const amount = parseInt(auctionBidInput.value);
    const playerId = parseInt(auctionBidderId.value);
    const success = store.makeBid(amount, playerId);
    if (success) { auctionBidInput.value = store.auction.currentBid + 10; }
}

// 房屋管理
const selectedBuildPropertyId = ref(null);
const selectedSellPropertyId = ref(null);

function handleBuild() {
    if (selectedBuildPropertyId.value !== null) {
        store.buildHouse(selectedBuildPropertyId.value);
    }
}

function handleSell() {
    if (selectedSellPropertyId.value !== null) {
        store.sellHouse(selectedSellPropertyId.value);
    }
}

// 状态计算属性
const debtor = computed(() => store.players.find(p => p.id === store.bankrupt.debtorId));
const creditor = computed(() => store.players.find(p => p.id === store.bankrupt.creditorId));
const requiredCash = computed(() => store.bankrupt.amountOwed);
const isInJail = computed(() => store.currentPlayer.jailTurns > 0);
const turnsInJail = computed(() => store.currentPlayer.jailTurns);

// 用于颜色条
const getColorStyle = (prop) => {
    if (prop.color === 'brown') return '#955438';
    if (prop.color === 'light-blue') return '#aae0fa';
    if (prop.color === 'pink') return '#d93699';
    if (prop.color === 'orange') return '#ff8503';
    if (prop.color === 'red') return '#e71d36';
    if (prop.color === 'yellow') return '#ffc300';
    if (prop.color === 'green') return '#2a9d8f';
    if (prop.color === 'dark-blue') return '#003049';
    if (prop.color === 'railroad') return '#333';
    if (prop.color === 'utility') return '#ccc';
    return '';
};

// 获取玩家在特定地块上的标记样式
const getPlayerMarkerStyle = (player) => {
    return {
        backgroundColor: player.color,
        position: 'absolute',
        width: '15px',
        height: '15px',
        borderRadius: '50%',
        border: '2px solid white',
        // 简单地使用绝对定位进行错位，防止重叠
        bottom: `${(player.id - 1) * 20 + 5}px`,
        left: `${(player.id - 1) * 20 + 5}px`,
        boxShadow: '0 0 5px rgba(0,0,0,0.5)',
    };
};
</script>

<template>
  <div id="game-container">
    <header>
      <h1>🎲 Vue Monopoly (定制版)</h1>
    </header>

    <!-- 侧边栏：玩家信息和控制台 -->
    <div class="sidebar">
      <h2>
        <span v-if="store.isGameActive">
            <span v-if="isInJail" style="color: darkorange;">🔒 {{ store.currentPlayer.name }} (入狱第 {{ turnsInJail }} 天)</span>
            <span v-else>🎮 {{ store.currentPlayer.name }}'s Turn</span>
        </span>
        <span v-else style="color: green;">🏆 游戏结束! {{ store.players.find(p => p.isActive)?.name }} 获胜!</span>
      </h2>
      <p>💰 Money: ${{ store.currentPlayer.money }}</p>
      <p>📍 Position: {{ store.currentProperty.position }} ({{ store.currentProperty.name }})</p>
      <p>🎲 Dice: {{ store.dice.join(' + ') }} = {{ store.dice[0] + store.dice[1] }}</p>

      <div v-if="store.lastCardDrawn" class="card-result">
          ✨ {{ store.lastCardDrawn }}
      </div>

      <hr>

      <!-- 核心动作区域 -->
      <div class="actions">
        <!-- 入狱时的操作 -->
        <div v-if="isInJail && store.currentAction === 'rollDice'">
            <h3>入狱操作</h3>
            <p>您已在监狱 {{ turnsInJail }} 天，最多可尝试 3 次掷骰。</p>
            <p v-if="turnsInJail < 4">或支付 $100 出狱。</p>
            <p v-else style="color: red; font-weight: bold;">必须支付 $100 强制出狱！</p>

            <button @click="store.rollDice">
                {{ turnsInJail < 4 ? '尝试掷骰 (出双倍即出狱)' : '掷骰子 (无效)' }}
            </button>
            
            <button 
                v-if="store.currentPlayer.money >= 100 && turnsInJail < 4" 
                @click="store.payForJailExit" 
                style="background-color: #03A9F4;"
            >
                支付 $100 出狱
            </button>
            
            <button 
                v-if="turnsInJail >= 3" 
                @click="store.payForJailExit" 
                style="background-color: #f44336;"
            >
                {{ turnsInJail === 3 ? '支付 $100 强制出狱' : '强制支付 $100 出狱' }}
            </button>
            
            <button v-else-if="turnsInJail < 3" @click="store.endTurn">跳过回合</button>
        </div>

        <!-- 正常流程 -->
        <div v-else-if="!isInJail && !store.bankrupt.isProcessing">
            <!-- 1. 掷骰子 -->
            <button 
                @click="store.rollDice" 
                :disabled="store.currentAction !== 'rollDice'"
                :style="{ backgroundColor: store.currentAction === 'rollDice' ? '#4CAF50' : '#ccc' }"
            >
                {{ store.currentAction === 'rollDice' ? '掷骰子' : '等待中...' }}
            </button>
            
            <!-- 2. 购买/拍卖选项 (askToBuy) -->
            <div v-if="store.currentAction === 'askToBuy'">
                <h3>购买地块</h3>
                <p>是否购买 {{ store.currentProperty.name }} (价格: ${{ store.currentProperty.price }})?</p>
                <button @click="store.buyProperty">购买</button>
                <button @click="store.startAuction(store.currentProperty.id)">拍卖 (强制)</button>
            </div>

            <!-- 3. 结束回合 -->
            <button 
                v-if="store.currentAction === 'endTurn'" 
                @click="store.endTurn"
                style="background-color: #ff9800;"
            >
                结束回合 >>
            </button>
        </div>
      </div>

      <hr>

      <!-- 房屋管理面板 -->
      <h3>🏠 房屋管理 (可随时操作)</h3>
      <div v-if="store.monopolies.length > 0">
        
        <!-- 建造房屋 -->
        <div class="house-action">
            <h4>建造房屋 (成本: 100%)</h4>
            <select v-model="selectedBuildPropertyId" style="width: 100%; margin-bottom: 10px;">
                <option :value="null" disabled>选择地块建造房屋</option>
                <optgroup v-for="mono in store.monopolies" :key="mono.group" :label="`垄断组 #${mono.group}`">
                    <option 
                    v-for="prop in mono.properties" 
                    :key="prop.id" 
                    :value="prop.id"
                    :disabled="prop.houses >= 5"
                    >
                    {{ prop.name }} ({{ prop.houses }} 栋, 成本: ${{ prop.houseCost }})
                    </option>
                </optgroup>
            </select>
            <button 
                @click="handleBuild" 
                :disabled="!selectedBuildPropertyId || store.currentPlayer.money < store.properties.find(p => p.id === selectedBuildPropertyId)?.houseCost"
                style="background-color: #2196F3;"
            >
                建造房屋
            </button>
        </div>

        <!-- 卖出房屋 -->
        <div class="house-action" style="margin-top: 15px;">
            <h4>卖出房屋 (回款: 50%)</h4>
            <select v-model="selectedSellPropertyId" style="width: 100%; margin-bottom: 10px;">
                <option :value="null" disabled>选择地块卖出房屋</option>
                <optgroup v-for="mono in store.monopolies" :key="mono.group" :label="`垄断组 #${mono.group}`">
                    <option 
                    v-for="prop in mono.properties.filter(p => p.houses > 0)" 
                    :key="prop.id" 
                    :value="prop.id"
                    >
                    {{ prop.name }} ({{ prop.houses }} 栋, 回款: ${{ prop.houseCost / 2 }})
                    </option>
                </optgroup>
            </select>
            <button 
                @click="handleSell" 
                :disabled="!selectedSellPropertyId"
                style="background-color: #FF5722;"
            >
                卖出房屋
            </button>
        </div>
      </div>
      <p v-else>没有完整的垄断地块组，无法进行房屋交易。</p>

      <hr>
      
      <!-- 玩家信息总览 -->
      <h3>玩家资产</h3>
      <div v-for="player in store.players" :key="player.id" class="player-summary" :style="{ borderLeft: `5px solid ${player.color}` }">
            <p>
                <span :style="{ color: player.color, fontWeight: 'bold' }">
                    {{ player.name }}
                </span>: ${{ player.money }}
            </p>
            <p class="tile-count">地块: {{ player.properties.length }}</p>
      </div>
    </div>
    
    <!-- 棋盘区域：使用 CSS Grid 重构 -->
    <div class="game-board-container">
        <!-- 拍卖模态框 -->
        <div v-if="store.auction.isActive" class="auction-modal">
            <h3>拍卖: {{ store.properties.find(p => p.id === store.auction.propertyId)?.name }}</h3>
            <p>当前最高出价: ${{ store.auction.currentBid }} (由 {{ store.players.find(p => p.id === store.auction.highestBidderId)?.name || '无人' }})</p>
            <p>你的出价:</p>
            <select v-model="auctionBidderId" style="margin-bottom: 10px;">
                <option v-for="p in store.players.filter(p => p.isActive)" :key="p.id" :value="p.id">
                    {{ p.name }}
                </option>
            </select>
            <input type="number" v-model.number="auctionBidInput" :min="store.auction.currentBid + 10" style="width: 100%; padding: 5px; margin-bottom: 10px;">
            <button @click="handleBid" :disabled="auctionBidInput <= store.auction.currentBid || store.players.find(p => p.id === auctionBidderId).money < auctionBidInput">
                出价 (${{ auctionBidInput }})
            </button>
            <button @click="store.finalizeAuction" style="background-color: #F44336; margin-left: 10px;">
                放弃/结束拍卖
            </button>
        </div>

        <!-- 破产清算模态框 -->
        <div v-if="store.bankrupt.isProcessing && debtor" class="auction-modal bankrupt-modal">
            <h3>破产清算 (Debt: ${{ requiredCash }})</h3>
            <p style="color: red; font-weight: bold;">{{ debtor.name }} 欠 {{ creditor?.name || '银行' }} ${{ requiredCash }}。</p>
            <p>你需要卖掉资产来偿还债务。</p>
            <button @click="store.attemptSolvency" style="background-color: #2196F3;">尝试偿还</button>
            <button @click="store.bankruptPlayer" style="background-color: #F44336; margin-left: 10px;">宣布破产</button>
        </div>

        <div class="monopoly-board">
            <div 
                v-for="(prop, index) in store.properties" 
                :key="prop.id" 
                :class="['tile', 'tile-' + index, prop.type]"
            >
                <!-- 地块颜色条 (仅用于房产) -->
                <div v-if="prop.color && prop.type === 'property'" class="color-bar" :style="{ backgroundColor: getColorStyle(prop) }"></div>

                <div class="tile-content">
                    <span class="tile-name">{{ prop.name }}</span>
                    <span v-if="prop.ownerId" class="owner-indicator" :style="{ color: store.players.find(p => p.id === prop.ownerId).color }">
                        Owner: {{ store.players.find(p => p.id === prop.ownerId).name }}
                    </span>
                    <div v-if="prop.houses > 0" class="house-icons">🏠 x {{ prop.houses }}</div>
                </div>

                <!-- 玩家标记 -->
                <div v-for="player in store.players" :key="player.id">
                    <div 
                        v-if="player.position === prop.id" 
                        class="player-marker" 
                        :style="getPlayerMarkerStyle(player)"
                    ></div>
                </div>
            </div>
            
            <!-- 棋盘中心区域 (Central Area) -->
            <div class="center-area">
                <p style="font-size: 40px; margin-bottom: 5px;">MONOPOLY</p>
                <p style="font-size: 16px;">定制版</p>
            </div>
        </div>
    </div>
  </div>
</template>

<style scoped>
/* Reset and Base Styles */
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}
#game-container {
    display: flex;
    max-width: 1600px;
    margin: 0 auto;
    font-family: 'Inter', sans-serif;
    background-color: #f7f7f7;
    min-height: 100vh;
}
header {
    width: 100%;
    padding: 10px 20px;
    background-color: #333;
    color: white;
    text-align: center;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 10;
}
h1 { font-size: 24px; }
.sidebar {
    width: 350px;
    padding: 70px 20px 20px 20px; /* 顶部留出 header 空间 */
    border-right: 1px solid #ddd;
    background-color: #fff;
    box-shadow: 2px 0 5px rgba(0,0,0,0.05);
    position: sticky;
    top: 0;
    height: 100vh;
    overflow-y: auto;
}
h2 { font-size: 18px; margin-bottom: 15px; }
h3 { font-size: 16px; margin-top: 15px; color: #444; }
h4 { font-size: 14px; margin-bottom: 5px; color: #666; }
p { margin-bottom: 5px; font-size: 14px; }

.actions button, .house-action button {
    padding: 10px 15px;
    border: none;
    border-radius: 8px;
    color: white;
    font-weight: bold;
    cursor: pointer;
    transition: background-color 0.3s, transform 0.1s;
    margin-top: 5px;
}
.actions button:hover, .house-action button:hover:not(:disabled) {
    opacity: 0.9;
    transform: translateY(-1px);
}
.actions button:disabled, .house-action button:disabled {
    background-color: #ccc !important;
    cursor: not-allowed;
}

.player-summary {
    padding: 10px;
    margin-bottom: 10px;
    background-color: #fafafa;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}
.tile-count {
    font-size: 12px;
    color: #888;
}
.card-result {
    padding: 10px;
    margin: 10px 0;
    background-color: #ffeb3b;
    border: 1px solid #fbc02d;
    border-radius: 8px;
    font-weight: bold;
    color: #333;
}

/* --- 核心棋盘样式 --- */
.game-board-container {
    flex-grow: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 70px 20px 20px 20px; /* 顶部留出 header 空间 */
}

.monopoly-board {
    display: grid;
    /* 11x11 网格，角落是宽的(120px)，中间地块是窄的(75px) */
    grid-template-columns: 120px repeat(9, 75px) 120px; 
    grid-template-rows: 120px repeat(9, 75px) 120px;
    border: 3px solid #333;
    background-color: #cde6d0; /* 棋盘背景色 */
    position: relative;
    max-width: 990px;
    max-height: 990px;
    border-radius: 15px;
    overflow: hidden; /* 保持圆角 */
}

.center-area {
    grid-column: 2 / 11;
    grid-row: 2 / 11;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    color: #333;
    background-color: #f0f0f0;
    border: 4px solid #fff;
    border-radius: 10px;
    box-shadow: inset 0 0 10px rgba(0,0,0,0.1);
}

.tile {
    border: 1px solid #333;
    padding: 5px;
    text-align: center;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    position: relative;
    font-size: 10px;
    background-color: #fff;
    overflow: hidden;
}

.color-bar {
    height: 15px;
    width: 100%;
    margin-bottom: 2px;
    border-radius: 2px 2px 0 0;
}

.tile-content {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 100%;
}

.tile-name {
    font-weight: bold;
    word-break: break-word;
    font-size: 10px;
}
.owner-indicator, .house-icons {
    font-size: 9px;
    margin-top: 2px;
}
.player-marker {
    z-index: 5;
}

/* --- 棋盘定位 (40 个地块) --- */

/* 底部地块 (ID 0 - 10) */
/* Tile 0: GO */
.tile-0 { grid-column: 11; grid-row: 11; } 
/* Tiles 1 to 9 */
.tile-1 { grid-column: 10; grid-row: 11; }
.tile-2 { grid-column: 9; grid-row: 11; }
.tile-3 { grid-column: 8; grid-row: 11; }
.tile-4 { grid-column: 7; grid-row: 11; }
.tile-5 { grid-column: 6; grid-row: 11; }
.tile-6 { grid-column: 5; grid-row: 11; }
.tile-7 { grid-column: 4; grid-row: 11; }
.tile-8 { grid-column: 3; grid-row: 11; }
.tile-9 { grid-column: 2; grid-row: 11; }
/* Tile 10: Jail */
.tile-10 { grid-column: 1; grid-row: 11; }

/* 左侧地块 (ID 11 - 20) */
.tile-11 { grid-column: 1; grid-row: 10; transform: rotate(90deg); }
.tile-12 { grid-column: 1; grid-row: 9; transform: rotate(90deg); }
.tile-13 { grid-column: 1; grid-row: 8; transform: rotate(90deg); }
.tile-14 { grid-column: 1; grid-row: 7; transform: rotate(90deg); }
.tile-15 { grid-column: 1; grid-row: 6; transform: rotate(90deg); }
.tile-16 { grid-column: 1; grid-row: 5; transform: rotate(90deg); }
.tile-17 { grid-column: 1; grid-row: 4; transform: rotate(90deg); }
.tile-18 { grid-column: 1; grid-row: 3; transform: rotate(90deg); }
.tile-19 { grid-column: 1; grid-row: 2; transform: rotate(90deg); }
/* Tile 20: Free Parking */
.tile-20 { grid-column: 1; grid-row: 1; }

/* 顶部地块 (ID 21 - 30) */
.tile-21 { grid-column: 2; grid-row: 1; transform: rotate(180deg); }
.tile-22 { grid-column: 3; grid-row: 1; transform: rotate(180deg); }
.tile-23 { grid-column: 4; grid-row: 1; transform: rotate(180deg); }
.tile-24 { grid-column: 5; grid-row: 1; transform: rotate(180deg); }
.tile-25 { grid-column: 6; grid-row: 1; transform: rotate(180deg); }
.tile-26 { grid-column: 7; grid-row: 1; transform: rotate(180deg); }
.tile-27 { grid-column: 8; grid-row: 1; transform: rotate(180deg); }
.tile-28 { grid-column: 9; grid-row: 1; transform: rotate(180deg); }
.tile-29 { grid-column: 10; grid-row: 1; transform: rotate(180deg); }
/* Tile 30: Go To Jail */
.tile-30 { grid-column: 11; grid-row: 1; }

/* 右侧地块 (ID 31 - 39) */
.tile-31 { grid-column: 11; grid-row: 2; transform: rotate(-90deg); }
.tile-32 { grid-column: 11; grid-row: 3; transform: rotate(-90deg); }
.tile-33 { grid-column: 11; grid-row: 4; transform: rotate(-90deg); }
.tile-34 { grid-column: 11; grid-row: 5; transform: rotate(-90deg); }
.tile-35 { grid-column: 11; grid-row: 6; transform: rotate(-90deg); }
.tile-36 { grid-column: 11; grid-row: 7; transform: rotate(-90deg); }
.tile-37 { grid-column: 11; grid-row: 8; transform: rotate(-90deg); }
.tile-38 { grid-column: 11; grid-row: 9; transform: rotate(-90deg); }
.tile-39 { grid-column: 11; grid-row: 10; transform: rotate(-90deg); }

/* 拍卖和破产模态框样式 */
.auction-modal {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    padding: 30px;
    background-color: white;
    border: 2px solid #333;
    box-shadow: 0 0 15px rgba(0, 0, 0, 0.8);
    z-index: 1000;
    border-radius: 10px;
    min-width: 300px;
}
.bankrupt-modal {
    border-color: red;
}
</style>


### 结果总结

您现在拥有一个**功能完备**的 Vue Monopoly 游戏：

* ✅ **40 个地块**：完整的经典棋盘数据。
* ✅ **卖房逻辑**：实现了 `sellHouse` Action，遵循了 **均匀卖房**（不能卖掉一组中房屋最多的地块）的规则。
* ✅ **卡片系统**：实现了 `drawCard` Action，并在落地到“命运”或“机会”时，会执行随机的卡片效果（如移动、收/付款、入狱等）。
* ✅ **UI 布局**：`App.vue` 中的 CSS Grid 样式已补全，棋盘将显示为标准的 40 格正方形布局。

您可以运行 `npm run dev` 来查看完整的棋盘和所有功能。