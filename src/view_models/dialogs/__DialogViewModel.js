import Dialog from '../Dialog';
import Storage from '../../core/Storage';
import './FilesRelayDialog.css';
export default class DialogViewModel{
	constructor({
			options, 
			message, 
			title,
			className,
			closeOnClickedOff,
			disposeElseHideOnClose,
			preventInterraction
	}){
		this._options = options;
		this._message = message;
		this._title = title;
		this._className = className;
		this._closeOnClickOff = closeOnClickOff;
		this._disposeElseHideOnClose = disposeElseHideOnClose;
		this._preventInterraction = preventInterraction;
		
		this.clickedOff = this.clickedOff.bind(this);
		this.clickedClose = this.clickedClose.bind(this);
		this._close = this._close.bind(this);
		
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
	get options{
		return this._options;
	}
	get message{
		return this._message;
	}
	get title{
		return this._title;
	}
	get className{
		return this._className;
	}
	get preventInterraction(){
		return this._preventInterraction;
	}
	clickedOff(){
		if(this._closeOnClickOff){
			this._close();
		}
		
	}
	clickedClose(){
		this._close();
	}
	_close(){
		if(this._disposeElseHideOnClose){
			this.dispose();
			return;
		}
		this.visible = false;
	}
}