import SliderHandle from './SliderHandle';
import ParameterErrors from '../errors/ParameterErrors';
import E from '../ui_core/E';
import './Slider.css';
const { throwNotProvided } = ParameterErrors;
export default class Slider{
    constructor({ min, max, initial, onValueChanged, isHorizontal, className}) {
        this._onValueChanged = onValueChanged;
        if (min === undefined) throwNotProvided("min");
        if (max === undefined) throwNotProvided("max");
        if (initial === undefined) throwNotProvided("initial");
        this._min = min;
        this._max = max;
        this._initial = initial;
        this._isHorizontal = isHorizontal?true:false;
		
		this.setValue = this.setValue.bind(this);
        this._constrainValue = this._constrainValue.bind(this);
        this._sliderHandleMoved = this._sliderHandleMoved.bind(this);
        this.setMin = this.setMin.bind(this);
        this.setMax = this.setMax.bind(this);
        this._updateSliderHandlePosition = this._updateSliderHandlePosition.bind(this);
        this._calculateAndDispatchNewValue = this._calculateAndDispatchNewValue.bind(this);
        this._setSliderPositionFromValue = this._setSliderPositionFromValue.bind(this);
        this.setFromInitialValue = this.setFromInitialValue.bind(this);
		
		const element = E.div('slider');
		this._element = element;
		element.classList.add(this._isHorizontal?'horizontal':'vertical');
		if(className){
			element.classList.add(className);
		}
		this._innerElement = E.div('inner');
		element.appendChild(this._innerElement);
		this._sliderHandle = new SliderHandle({callbackMoved:this._sliderHandleMoved});
		this._innerElement.appendChild(this._sliderHandle.element);
    }
	get handle(){
		return this._sliderHandle;
	}
	get element(){
		return this._element;
	}
    _sliderHandleMoved(dX, dY) {
        this._updateSliderHandlePosition(dX, dY);
    }
    _updateSliderHandlePosition(dX, dY) {
        const sliderHandle = this._sliderHandle;
        const inner = this._innerElement;
        const startPosition = sliderHandle.startPosition;
		if(this._isHorizontal){
			let newX = startPosition.x + dX;
			const innerWidth = inner.offsetWidth;
			if (newX < 0) newX = 0;
			else if (newX > inner.offsetWidth) newX = innerWidth;
			sliderHandle.setPosition({ x: newX, y: 0 });
			this._calculateAndDispatchNewValue(newX, innerWidth);
			return;
		}
        let newY = startPosition.y + dY;
        const innerHeight = inner.offsetHeight;
        if (newY < 0) newY = 0;
        else if (newY > inner.offsetHeight) newY = innerHeight;
        sliderHandle.setPosition({ x: 0, y: newY });
        this._calculateAndDispatchNewValue(newY, innerHeight);
    }
	setMin(value){
		this._min = value;
		this._constrainValue(this._value);
		this._setSliderPositionFromValue(this._value);
	}
	setMax(value){
		this._max = value;
		this._constrainValue(this._value);
		this._setSliderPositionFromValue(this._value);
	}
	setFromInitialValue(){
        this._setSliderPositionFromValue(this._initial);
	}
	setValue(value){
		this._setSliderPositionFromValue(value);
	}
    _calculateAndDispatchNewValue(newDesired, innerLength) {
		this._constrainValue(newDesired);
        this._onValueChanged(this._value);
    }
	_constrainValue(newDesired){
		const inner = this._innerElement;
		const innerLength = this._isHorizontal?inner.offsetWidth:inner.offsetHeight
        this._value = this._max - ((this._max - this._min) * (innerLength - newDesired) / innerLength) ;
	}
    _setSliderPositionFromValue(value) {
		if(this._isHorizontal){
			const innerWidth = this._innerElement.offsetWidth;
			const newX = innerWidth -((this._max - value) * innerWidth / (this._max - this._min));
			const sliderHandle = this._sliderHandle;
			sliderHandle.setPosition({ x: newX, y: 0 });
			return;
		}
        const innerHeight = this._innerElement.offsetHeight;
        const newY = innerHeight -((this._max - value) * innerHeight / (this._max - this._min));
        const sliderHandle = this._sliderHandle;
        sliderHandle.setPosition({ x: 0, y: newY });
    }
    componentDidMount() {
        this._setSliderPositionFromValue(this._initial);
    }
}