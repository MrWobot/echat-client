import EfficientMoveCycle from '../ui_core/EfficientMoveCycle';
import ParameterErrors from '../errors/ParameterErrors';
import E from '../ui_core/E';
const { throwNotProvided } = ParameterErrors;
export default class SliderHandle{
    constructor({ callbackMoved }) {
        if (!callbackMoved) throwNotProvided("callbackMoved");
        this._callbackMoved = callbackMoved;
        this.setPosition = this.setPosition.bind(this);
        this._handleDragStart = this._handleDragStart.bind(this);
        this._handleDragMove = this._handleDragMove.bind(this);
        this._handleDragEnd = this._handleDragEnd.bind(this);
        this._element = E.div('handle');
        this._startPosition = null;
        this._mouseStartPosition = null;
		this.setPosition({x:0, y:0});
        this._setCapturing(false);
		
		
		
        this._efficientMoveCycle = new EfficientMoveCycle({
            element: this._element,
            onStart: this._handleDragStart,
            onMove: this._handleDragMove,
            onEnd:this._handleDragEnd,
			stopPropagation:true,
			preventDefault:true
        });
		this._element.addEventListener('mousedown', this._handleMouseDown);
		this._element.addEventListener('mouseup', this._handleMouseUp);
		this._element.addEventListener('mouseleave', this._handlemouseLeave);
    }
	get element(){
		return this._element;
	}
    setPosition({x, y}) {
		this._element.style.top = `${y}px`;
		this._element.style.left = `${x}px`;
    }
	_setCapturing(value){
		if(value)
			this._element.classList.add('active');
		else
			this._element.classList.remove('active');
	}
    get startPosition() {
        return this._startPosition;
    }
    _handleDragStart(e, isTouch) {
		if(isTouch)
			e=e.touches[0];
        const element = this._element;
        this._startPosition = { x: element.offsetLeft+(element.offsetWidth/2), y: element.offsetTop+(element.offsetHeight/2) };
        this._mouseStartPosition = { x: e.clientX, y: e.clientY };
        this._setCapturing(true);
    }
    _handleDragMove(e, isTouch) {
		if(isTouch)
			e=e.touches[0];
        const dX = e.clientX - this._mouseStartPosition.x;
        const dY = e.clientY - this._mouseStartPosition.y;
        this._callbackMoved(dX, dY);
    }
    _handleDragEnd(e) {
        this._setCapturing(false);
    }
}