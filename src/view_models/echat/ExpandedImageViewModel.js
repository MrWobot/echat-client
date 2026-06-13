import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MenuCategoryGroupViewModel from './MenuCategoryGroupViewModel';
import MultimediaTokenHelper from '../../multimedia/MultimediaTokenHelper';
let instance = null, params = null;
export default class ExpandedImageViewModel{
	static initialize(params){
		if(instance!==null)
			throw new Error('Already Initialized');
		instance = new ExpandedImageViewModel(params);
		ExpandedImageViewModel.bindingsHandler.changed('instance', instance);
		return instance;
	}
	static get instance(){
		if(instance==null)
			throw new Error('Not initialized');
		return instance;
	}
	static dispose(){
		if(isNullOrUndefined(instance))return;
		instance.dispose();
		instance = null;
	}
	constructor({api}){
		this.show = this.show.bind(this);
		this.dispose = this.dispose.bind(this);
		this._maxZoom = 12;
		this._zoom = 2;
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'zoom', ()=>this.zoom, (value)=>this.zoom = value);
		exposeBinding(this, 'position', ()=>this.position, (value)=>this.position = value);
		exposeBinding(this, 'src', ()=>this.src);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get src(){
		return this._src;
	}
	get zoom(){
		return this._zoom;
	}
	set zoom(value){
		if(this._zoom===value)return;
		if(value<1)value = 1;
		else if(value>this._maxZoom)
			value = this._maxZoom;
		this._zoom = value;
		this.bindingsHandler.changed('zoom', value);
	}
	get position(){
		return this._position;
	}
	set position(value){
		if(this._position===value)return;
		if(value){
			if(this._position){
				if(value[0]===this._position[0]&&value[1]===this._position[1])return;
			}
		}
		this._position = value;
		this.bindingsHandler.changed('position', value);
	}
	get isOverflowing(){
		return this._isOverflowing;
	}
	set isOverflowing(value){
		if(this._isOverflowing===value)return;
		this._isOverflowing = value;
		this.bindingsHandler.changed('isOverflowing', value);
	}
	show({image}){
		this.visible = true;
		this.position = null;
		this._src = MultimediaTokenHelper.getUrl(image);
		this.bindingsHandler.changed('src', this._src);
	}
	dispose(){
		
	}
}
exposeBinding(ExpandedImageViewModel, 'instance', ()=>instance);