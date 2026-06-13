import CalendarDayOfTheMonthBase from './CalendarDayOfTheMonthBase';
export default class CalendarDayOfTheMonth extends CalendarDayOfTheMonthBase{
	constructor(params){
		super(params);
		const {disposes}=params;
		this._element.classList.add('day');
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