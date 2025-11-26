// src/stores/gameStore.js
import { defineStore } from 'pinia';
import propertiesData from './propertiesData';

// 简化的卡片效果列表
const communityChestCards = [
    { text: "银行失误，您获得 $200", action: (player) => player.money += 200 },
    { text: "支付医疗费 $100", action: (player) => player.money -= 100 },
    { text: "拿到遗产 $100", action: (player) => player.money += 100 },
    { text: "去监狱 (不经过起点)", action: (player, store) => store.sendToJail(player.id, false) },
];

const chanceCards = [
    { text: "向后退 3 步", action: (player, store) => store.movePlayer(-3) },
    { text: "前进到起点 (GO) 并获得 $300", action: (player, store) => store.movePlayer(0, 0) }, // 移动到 0
    { text: "前进到铁路 1 (ID 5)", action: (player, store) => store.movePlayer(5, 5) }, // 移动到 5
    { text: "修缮费：每栋房屋支付 $25, 每间酒店支付 $100", action: (player) => {
        let cost = 0;
        player.properties.forEach(propId => {
            const prop = store.properties.find(p => p.id === propId);
            if (prop.houses < 5) cost += prop.houses * 25; // 房屋
            if (prop.houses === 5) cost += 100; // 酒店
        });
        player.money -= cost;
        console.log(`${player.name} 支付修缮费 $${cost}`);
    }},
    { text: "去监狱 (不经过起点)", action: (player, store) => store.sendToJail(player.id, false) },
];


export const useGameStore = defineStore('game', {
    state: () => ({
        players: [
            { id: 1, name: 'Player 1', money: 3000, position: 0, color: '#FF0000', properties: [], jailTurns: 0, isActive: true, doublesCount: 0 },
            { id: 2, name: 'Player 2', money: 3000, position: 0, color: '#0000FF', properties: [], jailTurns: 0, isActive: true, doublesCount: 0 },
        ],
        properties: propertiesData,
        
        currentPlayerIndex: 0,
        dice: [0, 0],
        isGameActive: true,
        currentAction: 'rollDice', 
        lastCardDrawn: '', // 记录抽到的卡片内容

        auction: { bidLog: [], isActive: false, propertyId: null, currentBid: 0, highestBidderId: null },
        bankrupt: { isProcessing: false, debtorId: null, creditorId: null, amountOwed: 0 }
    }),

    getters: { 
        currentPlayer() {
            return this.players[this.currentPlayerIndex];
        },
        currentProperty() {
            return this.properties[this.currentPlayer.position];
        },
        monopolies() {
            const player = this.currentPlayer;
            const monopolies = [];

            // 1. 找到玩家拥有的所有地块
            const playerProperties = this.properties.filter(p => player.properties.includes(p.id));

            // 2. 按 group 分组
            const groups = playerProperties.reduce((acc, prop) => {
                if (prop.group) {
                    acc[prop.group] = acc[prop.group] || [];
                    acc[prop.group].push(prop);
                }
                return acc;
            }, {});

            // 3. 检查是否构成垄断
            for (const groupId in groups) {
                const groupProps = groups[groupId];
                if (groupProps.length > 0 && groupProps.length === groupProps[0].groupSize) {
                    monopolies.push({
                        group: groupId,
                        properties: groupProps
                    });
                }
            }

            return monopolies;
        },
    },

    actions: {
        // --- 核心流程控制 ---
        rollDice() {
            if (this.currentAction !== 'rollDice') return;
            const player = this.currentPlayer;
            
            const d1 = Math.floor(Math.random() * 6) + 1;
            const d2 = Math.floor(Math.random() * 6) + 1;
            this.dice = [d1, d2];
            const isDoubles = (d1 === d2);
            
            // 1. 处理入狱玩家的出狱尝试
            if (player.jailTurns > 0) {
                if (isDoubles) {
                    this.getOutOfJail();
                    console.log(`${player.name} 掷出双倍 (${d1}), 成功出狱!`);
                } else {
                    player.jailTurns++;
                    // 定制规则: 第三天 (第4次尝试) 强制出狱
                    if (player.jailTurns > 3) { 
                        this.payForJailExit(); // 强制支付出狱
                        console.log(`${player.name} 达到最大尝试次数，支付 $100 强制出狱。`);
                    } else {
                         // 未出狱，回合结束
                         this.currentAction = 'endTurn';
                         return; 
                    }
                }
            } 
            
            // 2. 处理正常玩家的掷骰
            if (isDoubles) {
                player.doublesCount++;
                if (player.doublesCount === 3) {
                    this.sendToJail(player.id, true); // 连续三次双倍，送入监狱
                    player.doublesCount = 0;
                    this.currentAction = 'endTurn'; 
                    return; 
                }
            } else {
                player.doublesCount = 0; 
            }

            // 3. 移动玩家
            const steps = d1 + d2;
            this.movePlayer(steps);
            
            if (!isDoubles && player.jailTurns === 0) {
                 this.currentAction = 'endTurn';
            }
        },

        movePlayer(stepsOrTargetPos, targetPos = -1) {
            const player = this.currentPlayer;
            let newPos;
            let passedGo = false;

            if (targetPos !== -1) {
                // 绝对移动 (用于卡片)
                newPos = targetPos;
                if (targetPos < player.position && targetPos !== 10) { // 目标位置小于当前位置且不是入狱，则经过起点
                    passedGo = true;
                }
            } else {
                // 相对移动 (用于掷骰或卡片)
                newPos = (player.position + stepsOrTargetPos);
            }
            
            // 处理经过起点
            if (newPos >= this.properties.length) {
                newPos %= this.properties.length;
                passedGo = true;
            }
            
            if (passedGo) {
                player.money += 300; // 定制规则：过起点 $300
                console.log(`${player.name} 经过起点，获得 $300`);
            }
            
            player.position = newPos;

            // 如果玩家落地在 "送你入狱" 地块 (Go To Jail)
            if (this.currentProperty.type === 'go-to-jail') {
                this.sendToJail(player.id, true);
                this.currentAction = 'endTurn'; 
                return;
            }

            this.handleLanding();
        },

        handleLanding() {
            const player = this.currentPlayer;
            const prop = this.currentProperty;

            if (prop.type === 'property' || prop.type === 'railroad' || prop.type === 'utility') {
                if (prop.ownerId === null) {
                    this.currentAction = 'askToBuy';
                } else if (prop.ownerId !== player.id) {
                    this.payRent(prop);
                    this.currentAction = 'endTurn';
                } else {
                    this.currentAction = 'endTurn'; // 自己的地块，结束回合
                }
            } else if (prop.type === 'tax') {
                const tax = prop.price;
                player.money -= tax;
                console.log(`${player.name} 支付 $${tax} 税金。`);
                this.currentAction = 'endTurn';
            } else if (prop.type === 'card') {
                this.drawCard(prop.subType);
                this.currentAction = 'endTurn';
            } else {
                // Corner/Jail/Free Parking: 流程结束
                this.currentAction = 'endTurn';
            }
        },

        endTurn() {
            const player = this.currentPlayer;
            // 只有掷出双倍且未入狱，才能再掷一次
            if (player.doublesCount > 0 && player.doublesCount < 3 && player.jailTurns === 0) {
                 this.currentAction = 'rollDice';
                 // 双倍计数不重置，以便处理三连双倍
            } else {
                 let nextPlayerIndex;
                 do {
                     nextPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
                     this.currentPlayerIndex = nextPlayerIndex;
                 } while (!this.players[this.currentPlayerIndex].isActive); 
                 this.currentAction = 'rollDice';
                 player.doublesCount = 0; // 切换玩家时重置双倍计数
            }
            this.lastCardDrawn = ''; // 清除卡片信息
            console.log(`--- ${this.currentPlayer.name} 的回合 ---`);
        },

        // --- 地产操作 ---

        buyProperty() { /* ... 保持不变 ... */ },
        payRent(prop) { /* ... 保持不变 ... */ },
        calculateRent(prop, diceValue) { /* ... 保持不变 ... */ },
        startAuction(propId) { /* ... 保持不变 ... */ },
        makeBid(amount, playerId) { /* ... 保持不变 ... */ },
        finalizeAuction() { /* ... 保持不变 ... */ },

        buildHouse(propId) {
            const prop = this.properties.find(p => p.id === propId);
            const player = this.currentPlayer;

            if (!prop || prop.ownerId !== player.id || prop.type !== 'property') return false;

            // 1. 检查资金
            if (player.money < prop.houseCost) return false;

            // 2. 检查垄断
            const monopolyGroup = this.properties.filter(p => p.group === prop.group);
            if (monopolyGroup.length !== prop.groupSize) return false;
            if (monopolyGroup.some(p => p.ownerId !== player.id)) return false;

            // 3. 检查均匀建房规则
            const minHouses = Math.min(...monopolyGroup.map(p => p.houses));
            if (prop.houses > minHouses) return false;
            
            // 4. 检查酒店限制 (最多 5 栋)
            if (prop.houses >= 5) return false;

            // 执行建造
            player.money -= prop.houseCost;
            prop.houses++;
            console.log(`${player.name} 在 ${prop.name} 上建造了房屋。`);
            return true;
        },

        // --- 新增：卖房逻辑 ---
        sellHouse(propId) {
            const prop = this.properties.find(p => p.id === propId);
            const player = this.currentPlayer;

            if (!prop || prop.ownerId !== player.id || prop.type !== 'property' || prop.houses === 0) return false;

            // 1. 检查垄断组
            const monopolyGroup = this.properties.filter(p => p.group === prop.group);
            
            // 2. 检查均匀卖房规则
            const maxHouses = Math.max(...monopolyGroup.map(p => p.houses));
            if (prop.houses < maxHouses) return false; 

            // 执行卖出
            const sellPrice = prop.houseCost / 2;
            player.money += sellPrice;
            prop.houses--;
            console.log(`${player.name} 从 ${prop.name} 上卖出房屋，获得 $${sellPrice}。`);
            return true;
        },
        
        // --- 入狱/出狱辅助 Actions ---

        sendToJail(playerId, passingGo) {
            const player = this.players.find(p => p.id === playerId);
            if (!player) return;
            
            player.position = 10; // 入狱地块 ID
            player.jailTurns = 1; 
            player.doublesCount = 0; 
            
            // 只有经过起点 (passingGo = true) 才给钱
            if (passingGo) {
                player.money += 300; 
                console.log(`${player.name} 经过起点，获得 $300 (在被送入监狱前)。`);
            }
            
            this.currentAction = 'endTurn'; 
            console.log(`${player.name} 被送入监狱!`);
        },

        getOutOfJail() { /* ... 保持不变 ... */ },
        payForJailExit() { /* ... 保持不变 ... */ },

        // --- 新增：卡片系统 ---
        drawCard(subType) {
            const player = this.currentPlayer;
            let cardList = subType === 'community' ? communityChestCards : chanceCards;
            
            // 随机抽取一张卡片
            const cardIndex = Math.floor(Math.random() * cardList.length);
            const card = cardList[cardIndex];

            // 记录并执行效果
            this.lastCardDrawn = `${subType === 'community' ? '命运' : '机会'}卡: ${card.text}`;
            console.log(`${player.name} 抽取卡片: ${card.text}`);

            // 执行卡片动作。需要传入 store 实例以允许卡片执行 movePlayer/sendToJail 等操作
            card.action(player, this);
        }
    }
});