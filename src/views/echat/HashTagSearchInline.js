import HashTag from './HashTag';
import EntriesSearch from './EntriesSearch';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import './HashTagSearchInline.scss';
export default class HashTagSearch extends EntriesSearch{
	constructor({model, propertyNameVisible}){
		super({
			model, 
			propertyNameVisible, 
			title:'hash tags matching...',
			createEntry:(model)=>new HashTag({model, bindSelected:true})
		});
		this._element.classList.add('hash-tag-search-inline');
		const currentHashTagElement = (this._currentHashTagElement = E.div('current-hash-tag'));
		this._element.insertBefore(this._currentHashTagElement, this._entriesElement);
		PropertyBindingFactory.standard(this, model, 'searchString', (searchString)=>{
			currentHashTagElement.textContent = '#'+(isNullOrUndefined(searchString)?'':searchString);
		});
		currentHashTagElement.addEventListener('click', model.clickedCurrent);
	}
} 