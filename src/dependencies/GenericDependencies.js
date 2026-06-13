import SnippetWindow from '../views/SnippetWindow';
import SnippetWindowViewModel from '../view_models/SnippetWindowViewModel';
export default class GenericDependencies{
	static isSnippetShowing(snippetViewModel){
		return true;
	}
	static getSnippetViewDerivedClass(snippetViewModel){
		return SnippetWindow;
	}
	static getSnippetViewModelDerivedClass(snippet){
		return SnippetWindowViewModel;
	}
}