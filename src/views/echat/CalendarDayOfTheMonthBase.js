import E from '../../ui_core/E';
import a from '../../ui_core/a';
import _createButton from '../../ui_core/_createButton';
export default class CalendarDayOfTheMonthBase{
	constructor({value, model, disposes}){
		const element = (this._element = E.div('calendar-day'));
		const innerElement = (this._innerElement = _createButton('', 'inner',  ()=>{}, disposes));
		const valueElement = (this._valueElement = E.div('value'));
		valueElement.textContent = String(value);
		element.appendChild(innerElement);
		a(element, 
			a(innerElement,
					valueElement));
		element.addEventListener('click', model.clicked);
	}
	set dayOfMonth(value){
		this._valueElement.textContent = String(value);
	}
}