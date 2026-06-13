import i from '../ui_core/i';
import isNullOrUndefined from '../core/isNullOrUndefined';
import _createImageButton from '../ui_core/_createImageButton';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './ScheduleButton.css';
const MILLISECONDS_IN_HOUR = 3600000;
const MILLISECONDS_IN_HALF_DAY = 43200000;
const TWO_PI=2*Math.PI;
export default class ScheduleButton {
    constructor({model, disposes}) {
		this._element = _createImageButton(i('ClockNoHands'), 'schedule-button', 
			model.showSchedule, disposes);
		this._minutesHandElement = E.div('minutes-hand');
		this._hoursHandElement = E.div('hours-hand');
		this._minutesHandElement.appendChild(E.div('visible-part'));
		this._hoursHandElement.appendChild(E.div('visible-part'));
		this._element.appendChild(this._minutesHandElement);
		this._element.appendChild(this._hoursHandElement);
		this._timeChanged = this._timeChanged.bind(this);
		this._hasComingUpChanged = this._hasComingUpChanged.bind(this);
		this._propertyBindingTime  = PropertyBindingFactory.standard(this,
			model, 'time', this._timeChanged);
		this._propertyBindingHasComingUp = PropertyBindingFactory.standard(this,
			model, 'hasScheduleEventComingUp', this._hasComingUpChanged);
		disposes.push(()=>this.myBindings.dispose());
	}
	get element(){
		return this._element;
	}
	_timeChanged(value){
		const radiansMinutes = TWO_PI*(value%MILLISECONDS_IN_HOUR)/MILLISECONDS_IN_HOUR;
		const radiansHours = TWO_PI*(value%MILLISECONDS_IN_HALF_DAY)/MILLISECONDS_IN_HALF_DAY;
		this._minutesHandElement.style.transform = `rotate(${radiansMinutes}rad)`;
		this._hoursHandElement.style.transform = `rotate(${radiansHours}rad)`;
	}
	_hasComingUpChanged(value){
		if(value)
			this._element.classList.add('has-coming-up');
		else
			this._element.classList.remove('has-coming-up');
	}
}