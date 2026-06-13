import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import Handles from '../../core/Handles';
import AdministratorPrivilages from '../../enums/AdministratorPrivilages';
import UserSelectionFieldViewModel from '../users/UserSelectionFieldViewModel';
import AdministratorsFailedReason from '../../enums/AdministratorsFailedReason';
import FlagToArray from '../../converters/FlagToArray';
import Dialogs from '../../dialogs/Dialogs';
import DialogType from '../../enums/DialogType';
let params, instance = null;
export default class AddAdministratorViewModel{
	static initialize(params){
		if(instance!==null)
			throw new Error('Already Initialized');
		instance = new AddAdministratorViewModel(params);
		AddAdministratorViewModel.bindingsHandler.changed('instance', instance);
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
	constructor(){
		this._selectedPrivilages = [];//AdministratorPrivilages.getValues();
		this._busyHandles = new Handles({onChange:()=>this.bindingsHandler.changed('busy', this.busy)});
		this.add = this.add.bind(this);
		this.dispose = this.dispose.bind(this);
		this._userSelectionField = new UserSelectionFieldViewModel({callbackSelectedChanged:(value)=>{
			this.bindingsHandler.changed('filledIn', this.filledIn);
		}});
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'busy', ()=>this.busy);
		exposeBinding(this, 'selectedPrivilages', ()=>this.selectedPrivilages, (value)=>this.selectedPrivilages = value);
		exposeBinding(this, 'allPrivilages', ()=>this.allPrivilages);
		exposeBinding(this, 'filledIn', ()=>this.filledIn);
			
	}
	get allPrivilages(){
		return AdministratorPrivilages.getTextValueObjs();
	}
	get administrators(){
		return this._administrators;
	}
	_setAdministrators(value){
		this._administrators = value;
		this.bindingsHandler.changed('administrators', this._administrators);
	}
	get filledIn(){
		return (!isNullOrUndefined(this.selectedPrivilages))&&(this.selectedPrivilages.length>0)
			&&this._userSelectionField.selected;
	}
	get userSelectionField(){
		return this._userSelectionField;
	}
	get selectedPrivilages(){
		return this._selectedPrivilages;
	}
	set selectedPrivilages(value){
		if(this._selectedPrivilages===value)return;
		this._selectedPrivilages = value;
		this.bindingsHandler.changed('selectedPrivilages', value);
		this.bindingsHandler.changed('filledIn', this.filledIn);
	}
	get busy(){
		return this._busyHandles.taken;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	show({api}){
		if(!api)throw new Error('api');
		this._api = api;
		this._userSelectionField.api = api;
		this.visible = true;
	}
	add(){
		const busyHandle = this._busyHandles.take();
		try
		{
			this._api.setAdministrator({
				userId:this._userSelectionField.selected.userId,
				privilages:FlagToArray.from(this.selectedPrivilages)
			})
			.then(({failedReason})=>{
				if(failedReason){
					Dialogs.show({
						options:[{text:'OK'}], 
						message:AdministratorsFailedReason.getMessage(failedReason),
						type:DialogType.Error
					});
				}
				else{
					this.visible = false;
				}
				busyHandle.dispose();
			})
			.catch(err=>{
				busyHandle.dispose();
				console.error(err);
			});
		}
		catch(err){
			busyHandle.dispose();
			console.error(err);
		}
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
}
exposeBinding(AddAdministratorViewModel, 'instance', ()=>instance);