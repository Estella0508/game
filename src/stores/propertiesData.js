// src/stores/propertiesData.js
// 包含一个完整的 40 个地块的经典大富翁布局。

const propertiesData = [
    // 0: Corner
    { id: 0, name: '起点 (GO)', type: 'corner', price: 0, color: 'special', ownerId: null, houses: 0, rent: [] }, 
    
    // Group 1: Brown (60/50)
    { id: 1, name: '棕色 A', type: 'property', price: 60, color: 'brown', ownerId: null, houses: 0, houseCost: 50, rent: [2, 10, 30, 90, 160, 250], group: 1, groupSize: 2 }, 
    { id: 2, name: '命运 (Community Chest)', type: 'card', subType: 'community', price: 0, color: 'special', ownerId: null, houses: 0, rent: [] },
    { id: 3, name: '棕色 B', type: 'property', price: 60, color: 'brown', ownerId: null, houses: 0, houseCost: 50, rent: [4, 20, 60, 180, 320, 450], group: 1, groupSize: 2 },
    { id: 4, name: '所得税 (Income Tax)', type: 'tax', price: 200, color: 'special', ownerId: null, houses: 0, rent: [] }, 

    // 5: Railroad 1
    { id: 5, name: '铁路 1', type: 'railroad', price: 200, color: 'railroad', ownerId: null, houses: 0, rent: [25, 50, 100, 200], group: 5, groupSize: 4 }, 
    
    // Group 2: Light Blue (100/50)
    { id: 6, name: '浅蓝 A', type: 'property', price: 100, color: 'light-blue', ownerId: null, houses: 0, houseCost: 50, rent: [6, 30, 90, 270, 400, 550], group: 2, groupSize: 3 }, 
    { id: 7, name: '机会 (Chance)', type: 'card', subType: 'chance', price: 0, color: 'special', ownerId: null, houses: 0, rent: [] },
    { id: 8, name: '浅蓝 B', type: 'property', price: 100, color: 'light-blue', ownerId: null, houses: 0, houseCost: 50, rent: [6, 30, 90, 270, 400, 550], group: 2, groupSize: 3 }, 
    { id: 9, name: '浅蓝 C', type: 'property', price: 120, color: 'light-blue', ownerId: null, houses: 0, houseCost: 50, rent: [8, 40, 100, 300, 450, 600], group: 2, groupSize: 3 }, 
    
    // 10: Corner
    { id: 10, name: '入狱 (Just Visiting)', type: 'jail', price: 0, color: 'corner', ownerId: null, houses: 0, rent: [] },

    // Group 3: Pink (140/100)
    { id: 11, name: '粉色 A', type: 'property', price: 140, color: 'pink', ownerId: null, houses: 0, houseCost: 100, rent: [10, 50, 150, 450, 625, 750], group: 3, groupSize: 3 }, 
    { id: 12, name: '电力公司', type: 'utility', price: 150, color: 'utility', ownerId: null, houses: 0, rent: [], group: 6, groupSize: 2 }, 
    { id: 13, name: '粉色 B', type: 'property', price: 140, color: 'pink', ownerId: null, houses: 0, houseCost: 100, rent: [10, 50, 150, 450, 625, 750], group: 3, groupSize: 3 }, 
    { id: 14, name: '粉色 C', type: 'property', price: 160, color: 'pink', ownerId: null, houses: 0, houseCost: 100, rent: [12, 60, 180, 500, 700, 900], group: 3, groupSize: 3 }, 
    
    // 15: Railroad 2
    { id: 15, name: '铁路 2', type: 'railroad', price: 200, color: 'railroad', ownerId: null, houses: 0, rent: [25, 50, 100, 200], group: 5, groupSize: 4 }, 

    // Group 4: Orange (180/100)
    { id: 16, name: '橙色 A', type: 'property', price: 180, color: 'orange', ownerId: null, houses: 0, houseCost: 100, rent: [14, 70, 200, 550, 750, 950], group: 4, groupSize: 3 }, 
    { id: 17, name: '命运 (Community Chest)', type: 'card', subType: 'community', price: 0, color: 'special', ownerId: null, houses: 0, rent: [] },
    { id: 18, name: '橙色 B', type: 'property', price: 180, color: 'orange', ownerId: null, houses: 0, houseCost: 100, rent: [14, 70, 200, 550, 750, 950], group: 4, groupSize: 3 }, 
    { id: 19, name: '橙色 C', type: 'property', price: 200, color: 'orange', ownerId: null, houses: 0, houseCost: 100, rent: [16, 80, 220, 600, 800, 1000], group: 4, groupSize: 3 }, 
    
    // 20: Corner
    { id: 20, name: '免费泊车 (Free Parking)', type: 'corner', price: 0, color: 'special', ownerId: null, houses: 0, rent: [] }, 

    // Group 5: Red (220/150)
    { id: 21, name: '红色 A', type: 'property', price: 220, color: 'red', ownerId: null, houses: 0, houseCost: 150, rent: [18, 90, 250, 700, 875, 1050], group: 5, groupSize: 3 }, 
    { id: 22, name: '机会 (Chance)', type: 'card', subType: 'chance', price: 0, color: 'special', ownerId: null, houses: 0, rent: [] },
    { id: 23, name: '红色 B', type: 'property', price: 220, color: 'red', ownerId: null, houses: 0, houseCost: 150, rent: [18, 90, 250, 700, 875, 1050], group: 5, groupSize: 3 }, 
    { id: 24, name: '红色 C', type: 'property', price: 240, color: 'red', ownerId: null, houses: 0, houseCost: 150, rent: [20, 100, 300, 750, 925, 1100], group: 5, groupSize: 3 }, 
    
    // 25: Railroad 3
    { id: 25, name: '铁路 3', type: 'railroad', price: 200, color: 'railroad', ownerId: null, houses: 0, rent: [25, 50, 100, 200], group: 5, groupSize: 4 }, 

    // Group 6: Yellow (260/150)
    { id: 26, name: '黄色 A', type: 'property', price: 260, color: 'yellow', ownerId: null, houses: 0, houseCost: 150, rent: [22, 110, 330, 800, 975, 1150], group: 6, groupSize: 3 }, 
    { id: 27, name: '黄色 B', type: 'property', price: 260, color: 'yellow', ownerId: null, houses: 0, houseCost: 150, rent: [22, 110, 330, 800, 975, 1150], group: 6, groupSize: 3 }, 
    { id: 28, name: '自来水公司', type: 'utility', price: 150, color: 'utility', ownerId: null, houses: 0, rent: [], group: 6, groupSize: 2 }, 
    { id: 29, name: '黄色 C', type: 'property', price: 280, color: 'yellow', ownerId: null, houses: 0, houseCost: 150, rent: [24, 120, 360, 850, 1025, 1200], group: 6, groupSize: 3 }, 
    
    // 30: Corner
    { id: 30, name: '送你入狱 (Go To Jail)', type: 'go-to-jail', price: 0, color: 'corner', ownerId: null, houses: 0, rent: [] },

    // Group 7: Green (300/200)
    { id: 31, name: '绿色 A', type: 'property', price: 300, color: 'green', ownerId: null, houses: 0, houseCost: 200, rent: [26, 130, 390, 900, 1100, 1275], group: 7, groupSize: 3 }, 
    { id: 32, name: '绿色 B', type: 'property', price: 300, color: 'green', ownerId: null, houses: 0, houseCost: 200, rent: [26, 130, 390, 900, 1100, 1275], group: 7, groupSize: 3 }, 
    { id: 33, name: '命运 (Community Chest)', type: 'card', subType: 'community', price: 0, color: 'special', ownerId: null, houses: 0, rent: [] },
    { id: 34, name: '绿色 C', type: 'property', price: 320, color: 'green', ownerId: null, houses: 0, houseCost: 200, rent: [28, 150, 450, 1000, 1200, 1400], group: 7, groupSize: 3 }, 
    
    // 35: Railroad 4
    { id: 35, name: '铁路 4', type: 'railroad', price: 200, color: 'railroad', ownerId: null, houses: 0, rent: [25, 50, 100, 200], group: 5, groupSize: 4 }, 

    // 36: Card
    { id: 36, name: '机会 (Chance)', type: 'card', subType: 'chance', price: 0, color: 'special', ownerId: null, houses: 0, rent: [] },
    
    // Group 8: Dark Blue (350/200)
    { id: 37, name: '深蓝 A', type: 'property', price: 350, color: 'dark-blue', ownerId: null, houses: 0, houseCost: 200, rent: [35, 175, 500, 1100, 1300, 1500], group: 8, groupSize: 2 }, 
    { id: 38, name: '奢侈税 (Luxury Tax)', type: 'tax', price: 100, color: 'special', ownerId: null, houses: 0, rent: [] }, 
    { id: 39, name: '深蓝 B', type: 'property', price: 400, color: 'dark-blue', ownerId: null, houses: 0, houseCost: 200, rent: [50, 200, 600, 1400, 1700, 2000], group: 8, groupSize: 2 }, 
];

export default propertiesData;