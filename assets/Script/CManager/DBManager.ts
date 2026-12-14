import { _decorator, JsonAsset, Node } from 'cc';
import OBT_UIManager from '../Manager/OBT_UIManager';
import OBT from '../OBT';
import { copyObject } from '../Common/utils';

export default class DBManager extends OBT_UIManager {
    static instance: DBManager = null;

    protected onLoad(): void {
        if (!DBManager.instance) {
            DBManager.instance = this;
        } else {
            this.destroy();
            return;
        }

        console.log("DB Manager loaded");
    }

    start() {

    }

    public getDBData(dbPath: string, isCommon: boolean = false): any {
        const assets = OBT.instance.resourceManager.getJSONAssets(dbPath, isCommon) as JsonAsset;
        if (assets) {
            return copyObject(assets.json);
        }
    }

    protected onDestroy(): void {
        DBManager.instance = null;
    }

    update(deltaTime: number) {
        
    }
}

