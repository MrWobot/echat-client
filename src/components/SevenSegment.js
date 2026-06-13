import i from '../ui_core/i';
import isNullOrUndefined from '../core/isNullOrUndefined';
import _createButton from '../ui_core/_createButton';
import E from '../ui_core/E';
import _dynamicIcon from '../ui_core/_dynamicIcon';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import DateTimeHelper from '../core/DateTimeHelper';
import './CalendarButton.css';
const MILLISECONDS_IN_HOUR = 3600000;
const MILLISECONDS_IN_HALF_DAY = 43200000;
const TWO_PI=2*Math.PI;
export default class CalendarButton {
    constructor({model, disposes, propertyNameNNotifications}) {
		const disposes = [];
		this._disposes = disposes;
		this._element = _createButton('', 'calendar-button', 
			model.showCalendar, disposes);
		this._textElement = E.div('text');
		this._textElementDayMonth = E.div('day-month');
		this._textElementYear = E.div('year');
		this._alertElement = E.div('alert');
		this._iconElement = _dynamicIcon('icon', 'Calendar', disposes);
		this._alertElement.innerHTML='!';
		this._element.appendChild(this._textElement);
		this._textElement.appendChild(this._textElementDayMonth);
		this._textElement.appendChild(this._textElementYear);
		this._element.appendChild(this._iconElement);
		this._element.appendChild(this._alertElement);
		this._todaysDateChanged = this._todaysDateChanged.bind(this);
		this._hasComingUpChanged = this._hasComingUpChanged.bind(this);
		this._propertyBindingTodaysDate = PropertyBindingFactory.standard(this,
			model, 'todaysDate', this._todaysDateChanged);
		this._propertyBindingHasComingUp = PropertyBindingFactory.standard(this,
			model, 'hasCalendarEventComingUp', this._hasComingUpChanged);
		disposes.push(()=>this.myBindings.dispose());
	}
	get element(){
		return this._element;
	}
	_todaysDateChanged(date){
		const yearString = String(date.getYear()+1900);
		const monthString = DateTimeHelper.getMonthString(date.getMonth(), true);
		const day = date.getDate();
		this._textElementDayMonth.innerText = `${day} ${monthString}`;
		this._textElementYear.innerText = yearString;
	}
	_hasComingUpChanged(value){
		if(value)
			this._element.classList.add('has-coming-up');
		else
			this._element.classList.remove('has-coming-up');
	}
}