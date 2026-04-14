import { _decorator, AudioClip, AudioSource, Collider2D, Component, Contact2DType, director, Input, input, instantiate, Label, Node, Prefab, tween, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Player')
export class Player extends Component {

    //旋转节点
    @property(Node) //箭靶节点
    targetNode: Node = null

    @property(Prefab)
    arrowPrefab: Prefab = null

    @property(Node)
    arrowTopNode: Node = null

    @property(Node)
    tipsNode: Node = null

    @property(Label)
    tibsLabel: Label = null

    @property(Label)
    targetPointNode: Label = null

    @property(Label)
    pointNode: Label = null

    angle = 0
    angleSpeed = 50
    running = true
    point = 0
    targetPoint = 15

    //音频播放
    @property(AudioClip)
    successAudio: AudioClip = null

    @property(AudioClip)
    shootAudio: AudioClip = null

    @property(AudioClip)
    failedAudio: AudioClip = null

    protected onLoad(): void {
        input.on(Input.EventType.TOUCH_START, this.touchStart, this)
    }
    
    protected onDestroy(): void {
        input.off(Input.EventType.TOUCH_START, this.touchStart, this)
    }

    start() {
        this.targetPointNode.string = `目标: 射入${this.targetPoint}把宝剑`
        this.pointNode.string = `当前: ${this.point}把`
    }

    update(deltaTime: number) {
        if(this.running){
            this.angle += this.angleSpeed * deltaTime
            this.angle %= 360
            this.targetNode.angle = this.angle
        }
    }

    touchStart(e){
        if(!this.running){
            return
        }
        this.shootPlay()
        const arrowNode = instantiate(this.arrowPrefab)        
        arrowNode.setParent(this.arrowTopNode)
        // arrowNode.setPosition(0, 0, 0)
        //-2.183 28.473
        //-2.183 63.435
        arrowNode.getComponent(Collider2D).on(Contact2DType.BEGIN_CONTACT, this.beginContact, this)
        const _targetNode = this.targetNode
        tween(arrowNode).to(0.3, {position: new Vec3(-2.183, 28.473, 0)}).call(() => {
            const worldPos = arrowNode.getWorldPosition()
            arrowNode.setParent(_targetNode)
            arrowNode.setWorldPosition(worldPos)
            arrowNode.angle = -_targetNode.angle
            arrowNode.getComponent(Collider2D).off(Contact2DType.BEGIN_CONTACT, this.beginContact, this)
            if(this.running){
                this.pointNode.string = `当前: ${++this.point}把`
                if(this.targetPoint == this.point){
                    this.res(true)
                    this.resPlay(true)
                }
            }
        }).start()
    }

    beginContact(e){
        this.res(false)
        this.resPlay(false)
    }

    res(flag: boolean){
        this.running = false
        input.off(Input.EventType.TOUCH_START, this.touchStart, this)
        if(flag){
            this.tibsLabel.string = '您成功了'
        }else {
            this.tibsLabel.string = '您失败了'
        }
        this.tipsNode.active = true
    }

    restart(){
        director.loadScene('scene')
    }

    shootPlay(){
        const audio = this.node.getComponent(AudioSource)
        audio.clip = this.shootAudio
        audio.play()
    }

    resPlay(flag: boolean){
        const audio = this.node.getComponent(AudioSource)
        audio.clip = flag ? this.successAudio : this.failedAudio
        audio.play()
    }

}

