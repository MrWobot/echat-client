import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import exposeBinding from '../mvvm/exposeBinding';
import TimeSource from '../time/TimeSource';
import DateTimeHelper from '../core/DateTimeHelper';
export default class CalendarViewModel{
	constructor(){
		this._hasComingUp = true;
		exposeBinding(this, 'todaysDate', ()=>this.todaysDate);
		this._hasCalendarEventComingUp=true;
		exposeBinding(this, 'hasCalendarEventComingUp', ()=>this.hasCalendarEventComingUp);
	}
	get todaysDate(){
		return TimeSource.date;
	}
	get hasCalendarEventComingUp(){
		return this._hasCalendarEventComingUp;
	}
}