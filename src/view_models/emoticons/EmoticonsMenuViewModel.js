import eventEnable from '../../core/eventEnable';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import exposeBinding from '../../mvvm/exposeBinding';
import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import EmoticonsMenuShowing from '../../emoticons/EmoticonsMenuShowing';
import CategoryViewModel from './EmoticonsMenuCategoryViewModel';
import EmoticonCategory from '../../emoticons/EmoticonCategory';
let params, instance;
export default class EmoticonsMenuViewModel{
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
			instance = new EmoticonsMenuViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	static show(params){
		EmoticonsMenuViewModel.instance.show(params);
	}
	static hide(params){
		EmoticonsMenuViewModel.instance.hide();
	}
	constructor({api, storage}){
		eventEnable(this);
		this._storage = storage;
		this._api=api;
		this.dispose = this.dispose.bind(this);
		this.show = this.show.bind(this);
		this.hide = this.hide.bind(this);
		this.showEmoticons = this.showEmoticons.bind(this);
		this.showGifs = this.showGifs.bind(this);
		this._pickedEmoticon = this._pickedEmoticon.bind(this);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'showing', ()=>this.showing, (value)=>this.showing = value);
		this._emoticonCategories = [new CategoryViewModel({category:EmoticonCategory.Smiley, 
			pickedEmoticon:this._pickedEmoticon})];
	}
	get emoticonCategories(){
		return this._emoticonCategories;
	}
	show({showing, callbackPickedEmoticon, callbackWhenDone, hideOnSelect}){
		this._callbackPickedEmoticon = callbackPickedEmoticon;
		this._callbackWhenDone = callbackWhenDone;
		this._hideOnSelect = hideOnSelect;
		if(! isNullOrUndefined(showing))
			this.showing = showing;
		this.visible = true;
	}
	hide(){
		this.visible = false;
	}
	showGifs(){
		this.showing = EmoticonsMenuShowing.Gifs;
	}
	showEmoticons(){
		this.showing = EmoticonsMenuShowing.Emoticons;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible ===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
		if(!value){
			if(this._callbackWhenDone){
				this._callbackWhenDone();
				this._callbackWhenDone = null;
			}
		}
	}
	get showing(){
		return this._showing;
	}
	set showing(value){
		if(this._showing===value)return;
		this._showing = value;
		this.bindingsHandler.changed('showing', value);
	}
	_pickedEmoticon(model){
		this._callbackPickedEmoticon(model);
		if(this._hideOnSelect)
			this.hide();
	}
	dispose(){
		this.myBindings.dispose();
	}
}
exposeBinding(EmoticonsMenuViewModel, 'instance', ()=>instance);