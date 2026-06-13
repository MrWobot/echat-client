import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import eventEnable from '../core/eventEnable';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import exposeBinding from '../mvvm/exposeBinding';
import exposeMethod from '../mvvm/exposeMethod';
import Handles from '../core/Handles';
import isNullOrUndefined from '../core/isNullOrUndefined';
import AssociateEntryType from '../enums/AssociateEntryType';
import WhenFinishedModifying from '../core/WhenFinishedModifying';
import FlagToArray from '../converters/FlagToArray';
import AssociateType from '../enums/AssociateType';
import getAbsoluteRectangle from '../ui_core/getAbsoluteRectangle';
import Dialogs from '../dialogs/Dialogs';
export default class SelectionFieldBaseViewModel{
	constructor({api, callbackSelectedChanged, SearchViewModelClass}){
		this._api = api;
		this._callbackSelectedChanged = callbackSelectedChanged;
		this._SearchViewModelClass = SearchViewModelClass;
		eventEnable(this);
		this.clearSearch = this.clearSearch.bind(this);
		this.clickedSelected = this.clickedSelected.bind(this);
		this.clickedTextBox = this.clickedTextBox.bind(this);
		this._doSearch = this._doSearch.bind(this);
		this.clearSelected = this.clearSelected.bind(this);
		this._updateClearSearchVisible  = this._updateClearSearchVisible.bind(this);
		this._dispatchFocusSearch = this._dispatchFocusSearch.bind(this);
		exposeBinding(this, 'searchString', ()=>this.searchString, (value)=>this.searchString=value);
		exposeBinding(this, 'clearSearchVisible', ()=>this.clearSearchVisible);
		exposeBinding(this, 'selected', ()=>this.selected, (value)=>this.selected = value);
		this._whenFinishedModifyingDoSearch = new WhenFinishedModifying({callback:this._doSearch, delay:300});
	}
	set api(value){
		this._api = value;
	}
	get selected(){
		return this._selected;
	}
	get searchString(){
		return this._searchString;
	}
	clearSelected(){
		this.searchString='';
		this.selected=null;
	}
	clickedTextBox({target}){
		const {l, t, h, w} = getAbsoluteRectangle(target);
		const top =  t+h;
		this._positionSearch = {left:l, top, width:w, maxHeight:document.body.offsetHeight - (3+top)};
		this._doSearch();
	}
	get clearSearchVisible(){
		return this._clearSearchVisible;
	}
	set searchString(value){
		if(this._searchString===value)return;
		this._searchString = value;
		this.bindingsHandler.changed('searchString', value);
		if(isNullOrUndefined(value)||value===''){
			this._updateClearSearchVisible();
			return;
		}
		this._whenFinishedModifyingDoSearch.trigger();
		this._updateClearSearchVisible();
	}
	clickedSelected(){
		this.selected=null;
		this._updateClearSearchVisible();
		this._doSearch();
		this._dispatchFocusSearch();
	}
	clearSearch(){
		if(this.selected){
			this.selected=null;
			this._doSearch();
		}
		else{
			this.searchString = '';
		}
		this._dispatchFocusSearch();
	}
	_doSearch(){
		const str = this.searchString;
		if(isNullOrUndefined(str)||str.length<1)return;
		this._SearchViewModelClass.instance.show({
			api:this._api,
			position:this._positionSearch,
			searchString:str, 
			callbackSelected:(r)=>this.selected = r
		});
	}
	_updateClearSearchVisible(){
		const value = this.selected||!(isNullOrUndefined(this.searchString)||this.searchString.length<1)
		if(this._clearSearchVisible===value)return;
		this._clearSearchVisible = value;
		this.bindingsHandler.changed('clearSearchVisible', value);
	}
	set selected(value){
		if(this._selected===value)return;
		this._selected = value;
		this._updateClearSearchVisible (value?true:false);
		this.bindingsHandler.changed('selected', value);
		this.bindingsHandler.changed('notFilledIn', this.notFilledIn);
		this._callbackSelectedChanged(value?true:false);
	}
	_dispatchFocusSearch(){
		this.dispatchEvent({type:'focusSearch'});
	}
	dispose(){
		
	}
}