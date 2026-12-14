import { _decorator, Component, Label, Node } from 'cc';
import OBT_Component from './OBT_Component';
import OBT from './OBT';
import { getFloatNumber } from './Common/utils';
import { GamePlayEvent } from './Common/Namespace';
const { ccclass, property } = _decorator;

@ccclass('LoadingProgress')
export class LoadingProgress extends OBT_Component {
    start() {
        OBT.instance.resourceManager.addLoadProgressListener((bundleName: string, finished: number, total: number) => {
            let progress: number = getFloatNumber(finished / total  * 100, 2);
            this.view("Progress").getComponent(Label).string = progress + "%";
        }, this);

        OBT.instance.resourceManager.addProgressInitListener(this.initLoadProgress, this);
    }

    private initLoadProgress(bundleName: string) {
        this.view("Progress").getComponent(Label).string = "0%";
    }

    update(deltaTime: number) {
        
    }
}


