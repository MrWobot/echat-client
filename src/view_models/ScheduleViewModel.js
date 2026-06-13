import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import exposeBinding from '../mvvm/exposeBinding';
import API from '../api/API';
import TimeSource from '../time/TimeSource';
export default class ScheduleViewModel{
	constructor(){
		this.showSchedule = this.showSchedule.bind(this);
		this._handleTimeSourceTick = this._handleTimeSourceTick.bind(this);
		this._time=TimeSource.millisecondsLocal;
		exposeBinding(this, 'time', ()=>this.time);
		exposeBinding(this, 'hasScheduleEventComingUp', ()=>this.hasScheduleEventComingUp);
		TimeSource.addEventListener('tick', this._handleTimeSourceTick);
	}
	get time(){
		return this._time;
	}
	get hasScheduleEventComingUp(){
		return this._hasScheduleEventComingUp;
	}
	_handleTimeSourceTick({millisecondsLocal}){
		this._time = millisecondsLocal;
		this.bindingsHandler.changed('time', this._time);
	}
	showSchedule(){
		
	}
}