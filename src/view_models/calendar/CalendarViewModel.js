import exposeBinding from '../../mvvm/exposeBinding';
import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import EChatUserAPI from '../../api/EChatUserAPI';
import DayInMonthViewModel from './DayInMonthViewModel';
import EventsEditorViewModel from './EventsEditorViewModel';
export default function CalendarViewModel(){
	const self = this;
	enableAcceptBindings(self);
	eventEnable(self);
	let menuExpanded = false, contextInfo, date = Date.now(), datePickerVisible = true,
		dayOfMonthFillers = [], dayOfMonths = [];
	var i=0;
	const get_ShowEventsForDay = (i)=>{
		return ()=>{
			EventsEditorViewModel.instance.show();
		};
	};
	const appendDayInMonth = ()=>dayOfMonths.push(new DayInMonthViewModel({showEventsForDay:get_ShowEventsForDay(i)}));
	while(i<6){
		dayOfMonthFillers.push(new DayInMonthViewModel({showEventsForDay:get_ShowEventsForDay(6-i)}));
		appendDayInMonth();
		i++;
	}
	while(i<31){
		appendDayInMonth();
		i++;
	}
	const changed = self.bindingsHandler.changed;
	Object.defineProperty(self, "menuExpanded", {
		get (){
			return menuExpanded;
		},
		set (value){
			if(menuExpanded===value)return;
			menuExpanded = value;
			changed('menuExpanded', value);
		},
		enumerable: true
	});
	Object.defineProperty(self, "contextInfo", {
		get (){
			return {title:'Calendar'};
		},
		enumerable: true
	});
	Object.defineProperty(self, "date", {
		get (){
			return date;
		},
		set(value){
			if(date===value)return;
			date = value;
			changed('date', value);
		},
		enumerable: true
	});
	Object.defineProperty(self, "datePickerVisible", {
		get (){
			return datePickerVisible;
		},
		set(value){
			if(datePickerVisible===value)return;
			datePickerVisible = value;
			changed('datePickerVisible', value);
		},
		enumerable: true
	});
	Object.defineProperty(self, "dayOfMonthFillers", {
		get (){
			return dayOfMonths;
		},
		enumerable: true
	});
	Object.defineProperty(self, "dayOfMonths", {
		get (){
			return dayOfMonthFillers;
		},
		enumerable: true
	});
	self.dispose= ()=>{
		self.bindingsHandler.dispose();
		self.dispatchEvent({type:'dispose'});
	};
	//UserPopupMenuViewModel.instance.addEventListener('showWall', showWall);
	exposeBinding(this, 'menuExpanded', ()=>menuExpanded, (value)=>menuExpanded = value);
	exposeBinding(this, 'contextInfo', ()=>self.contextInfo);
	exposeBinding(this, 'date', ()=>self.date, (value)=>self.date = value);
	exposeBinding(this, 'datePickerVisible', ()=>self.datePickerVisible);
}