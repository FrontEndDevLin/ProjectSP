import { _decorator, Component, Node } from 'cc';
import OBT_Component from '../../../OBT_Component';
import ItemBasic from '../Items/ItemBasic';
import ItemsManager from '../../../CManager/ItemsManager';
import OBT from '../../../OBT';
import { GamePlayEvent, ItemInfo } from '../../../Common/Namespace';
const { ccclass, property } = _decorator;

/**
 * 道具栏控制脚本
 * 
 * 格子大小56*56, 间距8, 盒子宽度328, 高度264, 外包围盒宽度332, 高度268
 */

@ccclass('ItemsWrap')
export class ItemsWrap extends OBT_Component {
    private _backpackWrapNode: Node = null;

    start() {

    }

    protected onLoad(): void {
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.ITEM_CHANGE, this.updateItemList, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.BACKPACK_INIT, this.loadItemList, this);
    }

    private _mountItemRectNode(backpackItem: ItemBasic, index?: number) {
        if (!this._backpackWrapNode) {
            this._backpackWrapNode = this.view("ScrollView/view/content");
            // GUI_GamePlayManager.instance.setBackpackWrapNode(this._backpackWrapNode);
        }
        const itemRect: Node = OBT.instance.uiManager.loadPrefab({ prefabPath: "GUI_Prepare/ItemRect" });
        itemRect.OBT_param1 = backpackItem;
        if (!index) {
            index = this._backpackWrapNode.children.length
        }
        itemRect.OBT_param2 = {
            index
        }

        OBT.instance.uiManager.mountNode({ node: itemRect, parentNode: this._backpackWrapNode });
    }
    public loadItemList() {
        let backpack: ItemBasic[] = ItemsManager.instance.getBackpack();
        backpack.forEach((backpackItem: ItemBasic, i: number) => {
            this._mountItemRectNode(backpackItem, i);
        })
    }
    public updateItemList({ hasItemInBackpack, backpackItem }: { hasItemInBackpack: Boolean, backpackItem: ItemBasic }) {
        if (hasItemInBackpack) {
            // 背包已有该道具，更新数量
            for (let node of this._backpackWrapNode.children) {
                let nodeBackpackItem: ItemInfo.BackpackItem = node.OBT_param1;
                if (nodeBackpackItem.id === backpackItem.props.code) {
                    node.OBT_param2.update();
                    break;
                }
            }
        } else {
            // 背包没有该道具，追加到列表后
            this._mountItemRectNode(backpackItem);
        }
    }

    update(deltaTime: number) {
        
    }
}


