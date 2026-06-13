import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import Handles from '../../core/Handles';
import arrayCompare from '../../core/arrayCompare';
import filterString from '../../core/filterString';
import eventEnable from '../../core/eventEnable';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import HashTagScopeTypes from '../../enums/HashTagScopeTypes';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import IgnoresManager from '../../ignores/IgnoresManager';
import Constants from '../../constants/Generated';
export default class HashTagSearchScopeTypeBaseMenuViewModel{
	constructor({}){
		this.handleResult = this.handleResult.bind(this);
		this._setEntries = this._setEntries.bind(this);
		this.clear = this.clear.bind(this);
		this.dispose = this.dispose.bind(this);
		exposeBinding(this, 'error', ()=>this.error);
		exposeBinding(this, 'entries', ()=>this.entries);
		exposeBinding(this, 'hasEntries', ()=>this.hasEntries);
	}
	get hasEntries(){
		return !isNullOrUndefined(this.entries)&&this.entries.length>0;
	}
	get error(){
		return this._error;
	}
	clear(){
		this._setEntries(null);
	}
	_setError(value){
		if(this._error===value)return;
		this._error = value;
		this.bindingsHandler.changed('error', value);
	}
	get entries(){
		return this._entries;
	}
	_setEntries(value){
		this._entries = value;
		this.bindingsHandler.changed('entries', value);
	}
	handleResult(result, nSearchOperation){
		const {success}=result;
		this._setError(!success);
		if(!success){
			this._setEntries(null);
			return;
		}
		this._handleEntries(result, nSearchOperation);
	}
	dispose(){
		
	}
}