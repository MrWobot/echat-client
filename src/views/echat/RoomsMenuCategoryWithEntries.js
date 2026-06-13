import E from '../../ui_core/E';
import i from '../../ui_core/i';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import OrderedItems from '../../tippler_ui/OrderedItems';
import Scroller from '../../components/Scroller';
import RoomSummary from './RoomSummary';
export default class RoomsMenuCategoryWithEntries{
	constructor({model, loaded}){
		this.dispose = this.dispose.bind(this);
		this._element = E.div('category');
		const scrollerChildElement = E.div('scroller-child');
		this._scroller = new Scroller({childElement:scrollerChildElement});
		const entriesElement = E.div('entries');
		this._element.appendChild(this._scroller.element);
		scrollerChildElement.appendChild(entriesElement);
		this._orderedItems = new OrderedItems({element:entriesElement,
			model, propertyNameItems:'entries', 
			createView:(model)=>new RoomSummary({model})});
		const noEntriesElement = E.span('no-entries');
		noEntriesElement.textContent = 'None';
		scrollerChildElement.appendChild(noEntriesElement);
		PropertyBindingFactory.standard(this, model, 'entries', 
			(v)=>{
				_addElseRemoveClass((!isNullOrUndefined(v))&&v.length>0, 'has-entries', this._element);
				this._scroller.resize();
			});
		PropertyBindingFactory.standard(this, model, 'busy', 
			(v)=>_addElseRemoveClass(v, 'busy', this._element));
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._scroller.dispose();
		this._orderedItems.dispose();
		this.myBindings.dispose();
	}
}