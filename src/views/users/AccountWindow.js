import i from '../../ui_core/i';
import './AccountWindow.css';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericWindow from '../../window/GenericWindow';
import TabPanel from '../../tippler_ui/TabPanel';
import AccountButton from '../../components/AccountButton';
import EditMyProfileButton  from '../../components/EditMyProfileButton';
import AssociatesButton from '../../components/AssociatesButton';
import SettingsButton from '../../components/SettingsButton';
import LogOutButton from '../../components/LogOutButton';
import E from '../../ui_core/E';
import _createImageButton  from '../../ui_core/_createImageButton';
import _createButton  from '../../ui_core/_createButton';
import ClickedOffManager  from '../../ui_core/ClickedOffManager';
export default class AccountWindow{
	constructor({accountViewModel}){
		const disposes = [];
		this._disposes =  disposes;
		this._model = accountViewModel;
		this._element = E.div('account-window');
		this._windowVisibleChanged= this._windowVisibleChanged.bind(this);
		this.dispose= this.dispose.bind(this);
		this._window = new GenericWindow({
			minimized:true, maximized:false, 
			minimizable:false, maximizable:false, closeable:false, 
			minimizeOnClose:true, resizable:false, dragable:false, 
			parentElement:null, element:this._element, 
			toggleMaximizeOnDoubleClick:false, noPosition:true,
			removeElementHandledExternally:true, minimizeIcon:null,
			maximizeIcon:null, closeIcon:i('UpArrow'),
			startPosition:null, autoHeight:false, noInnerPosition:true
		});
		this._tabElement = this._window.getTabElement();
		this._mainElement = this._window.getMainElement();
		this._accountButton = new AccountButton({model:accountViewModel, disposes});
		this._tabElement.insertBefore(this._accountButton.element, this._tabElement.childNodes[0]);
		this._clickedOffManager = new ClickedOffManager({element:this._element,
			hide:()=>this._propertyBindingVisible.set(false)});
		this._propertyBindingVisible = PropertyBindingFactory.standard(this, accountViewModel, 'windowVisible', this._windowVisibleChanged);
		
		this._children = [new EditMyProfileButton({model:accountViewModel, disposes, showText:true,
			methodNameClick:'showMyProfile'}),
		new AssociatesButton({model:accountViewModel, disposes, showText:true,
			methodNameClick:'showAssociatesEditor', propertyNameNNotifications:'nAssociateNotifications'}),
		new SettingsButton({model:accountViewModel, disposes, showText:true,
			methodNameClick:'clickedSettings'}),
		this._logOutButton = new LogOutButton({model:accountViewModel, disposes, showText:true,
			methodNameClick:'logOut'})];
		this._children.forEach(child=>this._mainElement.appendChild(child.element));
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
	}
	_windowVisibleChanged(value){
		if(value){
			this._window.unminimize();
			this._window.bringToFront();
			this._clickedOffManager.dispose();
			this._clickedOffManager.register();
			return;
		}
		this._clickedOffManager.dispose();
		this._window.minimize();
	}
}