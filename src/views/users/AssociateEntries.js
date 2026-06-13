import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import E from '../../ui_core/E';
import capitalizeFirstLetter from '../../core/capitalizeFirstLetter';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import OrderedItems  from '../../tippler_ui/OrderedItems';
import Scroller from '../../components/Scroller';
import createNoEntries from '../../components/createNoEntries';
import AssociateEntryType  from '../../enums/AssociateEntryType';
import AssociateEntry  from './AssociateEntry';
import ReceivedRequest from './ReceivedRequest';
import SentRequest  from './SentRequest';
import './AssociateEntries.scss';
export default class AssociateEntries{
	constructor({model, propertyNameEntries, title, associateEntryType, EntryClass, uneditable}){
		this._associateEntryType = associateEntryType;
		this._entriesChanged = this._entriesChanged.bind(this);
		const disposes = (this._disposes = []);
		this._model = model;
		if(!isNullOrUndefined(EntryClass)){
			this._EntryClass = EntryClass;
		}
		else
		{
			switch(associateEntryType){
				case AssociateEntryType.ReceivedRequest:
					this._EntryClass = ReceivedRequest;
					break;
				case AssociateEntryType.SentRequest:
					this._EntryClass = SentRequest;
					break;
				case AssociateEntryType.MyAssociates:
					this._EntryClass = AssociateEntry;
					break;
				default:
					throw new Error(`Not implemented for ${associateEntryType}`);
			}
		}
		this._element = E.div('associate-entries');
		this._element.classList.add(AssociateEntryType.getCssClass(associateEntryType)+'s');
		this._element.appendChild(createNoEntries({
			text:(
				associateEntryType===AssociateEntryType.ReceivedRequest
				?'No received requests...'
				:(
					associateEntryType===AssociateEntryType.SentRequest
					?'No sent requests...'
					:'No friends yet...'
				)
			),
			me:this,
			propertyNameHasEntries:`has${capitalizeFirstLetter(propertyNameEntries)}`,
			model
		}));
		this._entriesElement = E.div('entries');
		this._scroller = new Scroller({childElement:this._entriesElement});
		this.resize = this._scroller.resize;
		this._element.appendChild(this._scroller.element);
		this._orderedItems = new OrderedItems({
			element:this._entriesElement, 
			model, propertyNameItems:propertyNameEntries, 
			createView:(model)=> new this._EntryClass({model, uneditable})
		});
		PropertyBindingFactory.standard(this, model, propertyNameEntries, this._entriesChanged);
	}
	get element(){
		return this._element;
	}
	_entriesChanged(value){
		_addElseRemoveClass(isNullOrUndefined(value)||value.length<1, 'has-no-entries', this._element);
		this.resize();
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
}