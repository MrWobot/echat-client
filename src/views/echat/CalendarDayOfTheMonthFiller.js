import CalendarDayOfTheMonthBase from './CalendarDayOfTheMonthBase';
export default class CalendarDayOfTheMonthFiller extends CalendarDayOfTheMonthBase{
	constructor(params){
		super(params);
		const {disposes}=params;
		this._element.classList.add('filler');
		this._innerElement.disabled = true;
	}
	get element(){
		return this._element;
	}
	set visible(value){
		if(value)
			this._element.classList.add('visible');
		else
			this._element.classList.remove('visible');
	}
}