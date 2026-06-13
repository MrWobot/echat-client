import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import arrayCompare from '../../core/arrayCompare';
import filterString from '../../core/filterString';
import eventEnable from '../../core/eventEnable';
import Handles from '../../core/Handles';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import HashTagScopeTypes from '../../enums/HashTagScopeTypes';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MentionViewModel from './MentionViewModel';
import buildMessageGroupHandling from './buildMessageGroupHandling';
import buildMessageLoading from './buildMessageLoading';
import IgnoresManager from '../../ignores/IgnoresManager';
import Constants from '../../constants/Generated';
import HashTagSearchViewModel from './HashTagSearchViewModel';
let instance = null, params = null;
export default class HashTagSearchMenuViewModel extends HashTagSearchViewModel{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new HashTagSearchMenuViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	constructor({api, goToMessage, showRoom}){
		super({api, 
			goToMessage:(...args)=>{
				goToMessage.apply(null, args);
				this.visible = false;
			}, 
			showRoom:(...args)=>{
				showRoom.apply(null, args);
				this.visible = false;
			}
		});
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible === value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
}
exposeBinding(HashTagSearchMenuViewModel, 'instance', ()=>instance);