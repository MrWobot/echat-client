import i from '../../ui_core/i';
import a from '../../ui_core/a';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import DatePicker from '../../tippler_ui/DatePicker';
import CalendarDayOfTheMonth from './CalendarDayOfTheMonth';
import CalendarDayOfTheMonthFiller from './CalendarDayOfTheMonthFiller';
import './Calendar.scss';
export default function Calendar({model}){
	const self = this;
	const disposes =[];
	const element = (self.element = a(E.div('calendar')));
	const datePicker = new DatePicker({
		model, 
		propertyNameValue:'date', 
		propertyNameVisible:'datePickerVisible',
		createDayOfTheMonthPickerEntry:(params)=>{
			const {index}=params;
			const view = new CalendarDayOfTheMonth({...params, model:model.dayOfMonthFillers[index]});
			return view;
		},
		createDayOfTheMonthPickerFiller:(params)=>{
			const {index}=params;
			const view = new CalendarDayOfTheMonthFiller({...params, model:model.dayOfMonths[index]});
			return view;
		}
	});
	element.appendChild(datePicker.element);
		
	self.dispose = () => {
		datePicker.dispose();
		disposes.forEach(d=>d());
		this.myBindings?.dispose();
	};
}