import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericWindow from '../../window/GenericWindow';
import WindowEventNames  from '../../window/WindowEventNames';
import E from '../../ui_core/E';
import _createImageButton  from '../../ui_core/_createImageButton';
import _createButton  from '../../ui_core/_createButton';
import isNullOrUndefined   from '../../core/isNullOrUndefined';
import UserProfile from './UserProfile';
import './UserProfileWindow.css';
export default class UserProfileWindow{
	constructor({model}){
		const disposes = [];
		this._disposes =  disposes;
		this._model = model;
		this._element = E.div('user-profile-window');
		this._visibleChanged= this._visibleChanged.bind(this);
		this.dispose= this.dispose.bind(this);
		this._windowMinimized= this._windowMinimized.bind(this);
		this._handleShowing= this._handleShowing.bind(this);
		this._window = new GenericWindow({
			name:'My Profile',
			minimized:false, maximized:false, 
			minimizable:false, maximizable:true, closeable:true, 
			minimizeOnClose:true, resizable:true, dragable:true, 
			parentElement:document.body, element:this._element, 
			toggleMaximizeOnDoubleClick:true,
			removeElementHandledExternally:false, minimizeIcon:i('Minimize'),
			maximizeIcon:i('Maximize'), closeIcon:i('Close'),
			startPosition:null,
			minWidth:200, maxWidth:10000, minHeight:200, maxHeight:10000,
			defaultWidth:300, defaultHeight:300
		});
		this._tabElement = this._window.getTabElement();
		this._mainElement = this._window.getMainElement();
		this._userProfile = new UserProfile({model});
		this._mainElement.appendChild(this._userProfile.element);
		this._propertyBindingVisible = PropertyBindingFactory.standard(this, model, 'visible', this._visibleChanged);
		this._window.addEventListener(WindowEventNames.MINIMIZED, this._windowMinimized);
		model.addEventListener('showing', this._handleShowing);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._window.dispose();
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
		this._userProfile.dispose();
	}
	_visibleChanged(value){
		if(value){
			this._window.unminimize();
			this._window.bringToFront();
			return;
		}
		this._window.minimize();
	}
	_handleShowing(){
		this._window.bringToFront();
	}
	_windowMinimized(){
		this._propertyBindingVisible.set(false);
	}
}