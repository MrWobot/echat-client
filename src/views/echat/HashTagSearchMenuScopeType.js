import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import OrderedItems from '../../tippler_ui/OrderedItems';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import createNoEntries from '../../components/createNoEntries';
import spinner1 from '../../components/spinners/spinner1';
export default class HashTagSearchMenuScopeType{
	constructor({model, menuModel, scopeType, createEntry, title, className})
	{
		this.dispose = this.dispose.bind(this);
		this._element = E.div('child');
		this._element.classList.add(className);
		PropertyBindingFactory.standard(this, model, 'entries', (entries)=>{
			_addElseRemoveClass(isNullOrUndefined(entries)||entries.length<1, 'has-no-entries', this._element);
		});
		const titleElement = E.div('title');
		titleElement.textContent = title;
		const entriesWrapperElement = E.div('entries-wrapper');
		const entriesElement = E.div('entries');
		const noEntriesElement = createNoEntries({
			text:'No results',
			me:this,
			propertyNameHasEntries:'hasEntries', 
			model
		});	
		[titleElement, entriesWrapperElement].forEach(e=>this._element.appendChild(e));
		[entriesElement, noEntriesElement, spinner1()].forEach(e=>entriesWrapperElement.appendChild(e));
		this._orderedItems = new OrderedItems({
			element:entriesElement,
			model, 
			propertyNameItems:'entries', 
			createView:createEntry
		});
		PropertyBindingFactory.standard(this, menuModel, 'scopeTypesToSearch', (scopeTypesToSearch)=>{
			console.log('scopeTypesToSearch was: ');
			console.log(scopeTypesToSearch);
			console.log(scopeType);
			_addElseRemoveClass(isNullOrUndefined(scopeTypesToSearch)||scopeTypesToSearch.length<1||scopeTypesToSearch.indexOf(scopeType)>=0,
				'visible', this._element);
		});
		PropertyBindingFactory.standard(this, menuModel, 'busy', (busy)=>{
			_addElseRemoveClass(busy, 'busy', this._element);
		});
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._orderedItems.dispose();
	}
}